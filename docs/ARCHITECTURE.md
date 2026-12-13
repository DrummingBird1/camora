# Architecture

## Data flow

```
 RTSP camera ─► PlayerFactory (ExoPlayer, low latency, reconnect) ─┐
 USB capture ─► UvcManager (UVCAndroid, one device) ──────────────┤  video frames rendered into a Surface
 Demo camera ─► DemoScene (drawn on the phone) ───────────────────┤
                                                                  ▼
                                   VideoEncoder (MediaCodec H.264 or H.265, input Surface)
                                   AudioEncoder (MediaCodec AAC) ◄─ AudioTap (RTSP sound) / UvcAudioSource (USB audio)
                                                                  │  EncodedSink callbacks
                                                                  ▼
                                                       Mux (Outputs.kt)
                                        ┌─────────────────────────┴─────────────────────────┐
                                        ▼                                                   ▼
                                     Recorder                                           LiveStream
                               (MP4, MKV or TS file)                          (one timeline per viewer)
                                                                   ┌────────────────────────┼────────────────────────┐
                                                                   ▼                        ▼                        ▼
                                                              live fMP4               live MPEG-TS              HlsPackager
                                                                                                        (shared MPEG-TS segments)
                                                                   └────────────────────────┼────────────────────────┘
                                                                                            ▼
                                                                         StreamServer (NanoHTTPD, HTTP + HTTPS)
                                                 /                             list of the shared cameras
                                                 /watch/<id>                   page with MSE player + unmute button
                                                 /stream/<id>.mp4              live fMP4 (browser page)
                                                 /stream/<id>.ts               live MPEG-TS (DLNA TVs)
                                                 /hls/<id>/index.m3u8, seg<N>.ts
```

Display uses a separate player per tile (`SourceView`), so recording and streaming never depend on what is on screen. The cost is a second RTSP connection to the camera.

## Components

| Part | Responsibility |
|---|---|
| `Hub` | Singleton. Owns `Outputs` per camera, recording start/stop, the servers, motion events, retention cleanup, background monitors, remote access. Exposes `StateFlow`s to the UI. |
| `Outputs` / `Mux` | One encoder session per camera. `Mux` fans samples out to the recorder and the live stream and replays format info to late recorders. A session starts on the first consumer and stops when none is left (viewers get a 5 s grace). |
| `EncodeSource` | `RtspEncodeSource` (ExoPlayer decodes, renders into the encoder surface, taps audio), `UvcEncodeSource` (adds the encoder surface to the UVC renderer) and `DemoEncodeSource` (the built-in demo camera). |
| `VideoEncoder` | H.264 or H.265 (per camera) from a Surface. Quality = max height + bitrate preset (`EncodeParams`). If the device refuses, it tries 1080p, then VBR, then (for H.265) H.264. |
| `LiveStream` | One stream per viewer, as fragmented MP4 (init segment, then one fragment per sample) or as MPEG-TS (`MpegTs.kt`). Each viewer's timeline starts at its first key frame; a slow viewer is dropped back to the next key frame. |
| `HlsPackager` | Cuts the same samples into MPEG-TS segments of about 1 s that each start with a key frame; keeps the last 8; serves a live playlist. Created on the first HLS request and dropped after 20 s without requests. |
| `StreamServer` | Routes, secret key check (`?k=`), CORS for HLS. HTTPS is a second instance with a Keystore-backed self-signed certificate (`TlsSupport`). |
| `PlayerFactory` | RTSP ExoPlayer with tiny buffers (a little larger when feeding the encoder), reconnect after errors, ends and silent stalls (10 s watchdog). |
| `MotionDetector` | Pure: compares 64×36 luma thumbnails, three sensitivities, 10 s cool-down. |
| Foreground motion | `SourceView` reads a `TextureView` bitmap every 400 ms. |
| Background motion | `MotionMonitor` decodes each motion-enabled camera into `GlFrameSampler` (GPU → 64×36 pixels). Runs only when the app is in the background and the setting is on; `Hub.onAppBackground/Foreground` start and stop it. |
| `Recorder` | `Mp4Recorder` (MediaMuxer) is the default. `MkvRecorder` and `TsRecorder` write their own container, so a file cut off by a crash still plays. |
| `RecordingStorage` | Where recordings go: the phone, an SD card, or a folder the user picked (for example on a USB drive). Lists, deletes and moves them. |
| `Retention` | Pure: which recordings to delete by age and total size, never the files being written. `Hub` also refuses or stops recording on low free space, low battery or heat. |
| `UvcManager` | Opens the capture card (UVCAndroid), picks 720p at the highest frame rate (up to 60, MJPEG preferred) by default or the user's mode, fans frames out to any number of surfaces. |
| `Onvif`, `Dlna`, `Upnp`, `CastController` | Discovery and control protocols. Text building/parsing is in pure objects with unit tests. |
| `KeepAliveService` | Foreground service (special use + microphone when permitted) while recording, streaming or monitoring. |

## Timestamps and sync

- Video timestamps come from ExoPlayer's frame release times (`System.nanoTime` basis) as seen by the encoder surface; audio is mapped to the same clock through the frame currently on screen (`EncodeSource.onPcm`).
- Recorder: samples are relative to the first video sample; audio earlier than that is dropped. Video waits up to 2 s for the audio format, then records without sound.
- `LiveStream.Client`: a separate timeline per viewer (in fMP4, 90 kHz video and sample-rate audio). `HlsPackager` uses one shared timeline from its first key frame.

## Data

- Cameras: DataStore (`cameras_json`), URL encrypted with `SecretBox`. Plain-text URLs written by tooling are accepted and encrypted on the next save.
- Settings: DataStore (`settings`). Motion events: SharedPreferences (`events`, newest 200). Stream key: SharedPreferences (`hub`).
- Recordings: `Movies/IPCamHub` in the app's own storage on the phone or SD card (no storage permission; removed with the app), or in a folder picked through the system folder picker (stays after uninstall).

## Network surface

HTTP 8080 and optional HTTPS 8443, every route behind the random key. HLS responses allow other origins (CORS), for Cast receivers and web players. Outgoing: RTSP to cameras, SSDP/mDNS discovery, ONVIF SOAP, DLNA SOAP, UPnP SOAP to the router (only with remote access on, which forwards the HTTPS port).
