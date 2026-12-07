# Development notes

Things that are not obvious from the code. See also [ARCHITECTURE.md](ARCHITECTURE.md) and [TESTING.md](TESTING.md).

## Conventions

- Keep logic that does not need Android types in pure Kotlin with a unit test (`Retention`, `Fmp4`, `HlsPackager`, `DlnaText`, `UpnpText`, `OnvifText`, `MotionDetector`). Android-specific code stays thin.
- Encoder callbacks, the HTTP server and the audio tap run off the main thread. UI state lives in `StateFlow`s on `Hub`. Anything touching ExoPlayer or `Hub` outputs runs on the main thread (`Dispatchers.Main.immediate`).
- One encoder session per camera, shared by recording and every viewer. Add a sink instead of opening a second encoder.
- Network and device features degrade quietly: missing Google Play services, router, TV or microphone permission is a normal case, not an error.
- Camera URLs may contain passwords and are encrypted at rest (`SecretBox`). Never log them or put them in a URL query. The stream key (`?k=`) is secret too.
- User-visible strings come from `tools/i18n/catalog.js`; use `Strings.get(R.string.key, args)`, which also works outside composables. To try a language on a device: `adb shell cmd locale set-app-locales app.ipcamhub --locales ar` (use `""` to reset).

## Decisions already made

- Capture cards run at 720p60 in practice. Output can be up to 4K in H.264 or H.265 (per camera). H.265 goes through MP4, HLS/TS (stream type 0x24) and MSE (`hvc1` and `hvcC` from `Hevc.kt`). HDR is not supported.
- Browser streaming uses fragmented MP4 over MSE for the lowest delay (about 0.3 to 1 s). HLS uses MPEG-TS segments of 1 s: TVs and Cast reject fMP4 HLS, and 0.5 s segments made Cast stutter.
- DLNA defaults to live MPEG-TS over HTTP (`/stream/<id>.ts`). TVs accept it only when the HEAD probe returns a `Content-Length`.
- TV delay with DLNA and the default Cast receiver is a few seconds and comes from the TV's own buffer. A sub-second Cast would need a custom receiver, which is not done.
- RTSP over TCP by default; UDP is a per-camera option.
- Remote viewing: a VPN is the recommended way. UPnP with HTTPS is opt-in with a warning.
- Recording and streaming re-encode, so every sink gets one consistent stream.

## Gotchas

- **Kotlin init order.** Property initialisers and `init {}` run in declaration order. `VideoEncoder` once passed a not-yet-initialised callback to `MediaCodec` and silently produced no output. Use a function when `init {}` needs it.
- **Name shadowing.** Inside `Hub`, the field `app` shadows the package `app.`; import classes instead of writing fully qualified names inline.
- **Never read decoder output through `ImageReader` planes.** On Samsung/Qualcomm the decoder emits a vendor compressed format, and touching `image.planes` aborts the process. `GlFrameSampler` samples through the GPU instead.
- **ExoPlayer clocks.** Audio sink timestamps carry a fixed offset of 1e12 microseconds that video frame metadata does not; `EncodeSource` removes it. Audio is mapped to wall time through the video frame on screen so lip-sync holds.
- **Timestamps must strictly increase.** Frames released in a burst can share a timestamp; the recorder and packagers nudge them forward.
- **RTSP transport.** With two tracks, a UDP-first attempt that the server rejects breaks in Media3, and emulators and NATs cannot receive UDP.
- **RTSP lip-sync.** Media3's H.264/H.265 RTSP readers start the video clock at the first video packet, audio readers at the RTP-Info time. `RtspSyncProbe` corrects this in TCP mode. AAC encoding adds about 3072 samples of start-up delay that `AudioEncoder` compensates.
- **Keystore TLS key** must allow `DIGEST_NONE`, or the TLS 1.3 handshake fails with "Incompatible digest".
- **UVCAndroid** adds storage permissions to the manifest; they are removed with `tools:node="remove"`. `CAMERA` and `RECORD_AUDIO` are kept on purpose (capture card video and sound).
- **Background work.** Android will not start a foreground service once the app is in the background. `Hub.updateService` starts it while the app is visible whenever background motion watching is set up.
- **Gradle memory.** R8 failed once with a 2 GB heap; `gradle.properties` gives it 3 GB.
- **Emulator limits.** Its hardware decoder corrupts the decoder-to-encoder surface path and its codecs are software. Judge picture quality, speed and heat on a real device.
- **Newer Android versions** are tightening local-network access. If discovery of cameras, TVs or Cast devices fails on a new Android, check the local-network permission first.
- **Driving the UI with adb.** Wake the screen first (`input keyevent KEYCODE_WAKEUP`). In right-to-left languages the screen coordinates are mirrored.
- **Windows dev machines.** Check a port before binding a test server and never stop a process you did not start. Node timers tick every ~15.6 ms, so the fake RTSP server schedules frames by wall clock.

## Capture card facts (MS2109, UVC)

Measured on one Samsung phone:

- Needs the `CAMERA` permission, and the kernel UVC driver must be released first (`UvcManager` does both).
- 1280x720 MJPEG delivers a full 60 fps. Larger MJPEG modes, 1080p included, deliver only about 8 fps on that phone although the card is fine on a PC. Auto mode therefore picks 720p60.
- Uncompressed (YUY2) modes deliver their listed rate (720x480@30, 1280x720@10); 1080p is only 5 fps because of USB 2 bandwidth.
- The card's sound arrives as a separate USB audio input (48 kHz stereo). Digital silence usually means the source was quiet.

## Measuring

Measure rather than guess: `tools/dev/stream-viewer.js` records per-second bytes of a live stream, `ffprobe` gives frame rate, resolution and A/V durations, and a burned-in frame counter in the test video gives end-to-end latency.
