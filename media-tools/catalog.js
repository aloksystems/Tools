"use strict";
const catalog = [];
let section = "Audio editing";
function add(id, name, description, fields = {}) {
  catalog.push({ id, name, description, section, fields });
}
const speed = { "Speed ×": [1.25, 0.5, 2, 0.01] };
const range = {
  "Start (s)": [0, 0, 86400, 0.001],
  "End (s, 0 = end)": [0, 0, 86400, 0.001],
};
add(
  "audio-trimmer",
  "Audio Trimmer",
  "Keep a section between two times and save it as WAV.",
  range,
);
add(
  "audio-joiner",
  "Audio Joiner",
  "Arrange clips in order and join them with an optional gap.",
  { "Gap (s)": [0, 0, 30, 0.01] },
);
add(
  "audio-fade",
  "Audio Fade In and Out",
  "Apply smooth changes in level at the beginning and end.",
  { "Fade in (s)": [0.3, 0, 120, 0.01], "Fade out (s)": [0.5, 0, 120, 0.01] },
);
add(
  "audio-volume",
  "Change Audio Volume",
  "Scale the level of each channel. Peaks outside the WAV range are clipped.",
  { "Volume (%)": [75, 0, 400, 1] },
);
add(
  "normalize-audio",
  "Normalize Audio",
  "Set the loudest sample to a target peak in dBFS.",
  { "Peak (dBFS)": [-1, -60, 0, 0.1] },
);
add("reverse-audio", "Reverse Audio", "Reverse all audio channels together.");
add(
  "audio-converter",
  "Audio to WAV Converter",
  "Decode browser-supported audio and save 16-bit PCM WAV.",
  { "Sample rate": ["48000", "44100", "22050", "16000"] },
);
add(
  "stereo-to-mono",
  "Stereo and Mono Converter",
  "Mix channels to mono or duplicate a mono track to stereo.",
  { Output: ["Mono", "Stereo"] },
);
add(
  "remove-silence",
  "Remove Silence",
  "Cut quiet stretches longer than the chosen duration.",
  {
    "Threshold (dBFS)": [-45, -90, -5, 1],
    "Minimum (ms)": [250, 20, 5000, 10],
  },
);
add(
  "audio-speed",
  "Change Audio Speed",
  "Change speed and pitch together.",
  speed,
);
add(
  "audio-tempo",
  "Change Tempo",
  "Stretch or shorten audio while keeping pitch approximately constant.",
  speed,
);
add(
  "audio-pitch",
  "Pitch Shifter",
  "Shift pitch in semitones while retaining the original duration.",
  { Semitones: [3, -12, 12, 1] },
);
section = "Audio analysis";
add(
  "audio-inspector",
  "Audio Inspector",
  "Inspect duration, decoded channels, sample rate and peak levels.",
);
add(
  "audio-waveform",
  "Waveform Viewer",
  "Plot the peak envelope of the first channel and download a PNG.",
);
add(
  "audio-spectrogram",
  "Audio Spectrogram",
  "Inspect the first channel by time and frequency. Brighter colors show stronger frequencies.",
  { "Upper frequency (Hz)": [8000, 500, 24000, 100] },
);
section = "Sound generators";
const duration = { "Duration (s)": [5, 0.1, 120, 0.1] };
const freq = [440, 20, 18000, 1];
add("tone-generator", "Tone Generator", "Create a steady reference tone.", {
  Wave: ["Sine", "Square", "Triangle", "Sawtooth"],
  "Frequency (Hz)": freq,
  ...duration,
});
add(
  "frequency-sweep",
  "Frequency Sweep",
  "Move between two frequencies over time.",
  {
    "From (Hz)": [100, 20, 18000, 1],
    "To (Hz)": [2000, 20, 18000, 1],
    Curve: ["Linear", "Logarithmic"],
    ...duration,
  },
);
add(
  "binaural-beats",
  "Binaural Beats",
  "Generate separate left and right sine waves with a frequency offset.",
  {
    "Left (Hz)": [220, 20, 15000, 1],
    "Difference (Hz)": [8, 0.1, 100, 0.1],
    ...duration,
  },
);
add(
  "dtmf-generator",
  "DTMF Tone Generator",
  "Create dual-tone sounds for digits, star and hash.",
  {
    Keys: "123#",
    "Key (ms)": [160, 50, 1000, 10],
    "Gap (ms)": [60, 0, 500, 10],
  },
);
add(
  "noise-generator",
  "White, Pink and Brown Noise",
  "Generate a noise sample for listening or audio testing.",
  { Color: ["White", "Pink", "Brown"], ...duration },
);
add(
  "metronome",
  "Metronome",
  "Generate a timed click track with an accented first beat.",
  {
    BPM: [100, 30, 300, 1],
    "Beats per bar": [4, 1, 12, 1],
    Bars: [4, 1, 32, 1],
  },
);
section = "Video editing";
add(
  "video-trim",
  "Trim Video",
  "Keep a selected time range and its audio.",
  range,
);
add(
  "video-compress",
  "Compress Video",
  "Re-encode at a target video bitrate. Output size depends on the source.",
  { "Bitrate (kbps)": [1200, 80, 20000, 10] },
);
add(
  "video-resize",
  "Resize Video",
  "Set a new width in pixels and preserve aspect ratio.",
  { "Width (px)": [640, 16, 3840, 2] },
);
add(
  "video-crop",
  "Crop Video",
  "Center the crop on the selected aspect ratio.",
  { Ratio: ["1:1", "16:9", "9:16", "4:3"] },
);
add(
  "video-rotate",
  "Rotate and Flip Video",
  "Rotate clockwise and optionally mirror the picture.",
  { Degrees: ["90", "180", "270", "0"], Mirror: ["No", "Yes"] },
);
add(
  "video-speed",
  "Change Video Speed",
  "Retime the picture and soundtrack together. Audio pitch follows the speed.",
  speed,
);
add(
  "mute-video",
  "Remove Audio from Video",
  "Export the picture without any audio track.",
);
add(
  "video-converter",
  "Video Converter",
  "Choose a target container. Available encoders depend on your browser.",
  { Format: ["WebM", "MP4"] },
);
add(
  "extract-audio",
  "Extract Audio from Video",
  "Save the primary soundtrack as 16-bit PCM WAV.",
);
section = "Frames & GIFs";
add(
  "video-inspector",
  "Video Metadata",
  "Read picture dimensions, duration, video codec and soundtrack details.",
);
add(
  "video-thumbnails",
  "Video Thumbnails",
  "Capture one frame at a chosen time as a PNG.",
  { "Time (s)": [0, 0, 86400, 0.001] },
);
add(
  "video-frames",
  "Video Frame Extractor",
  "Sample evenly spaced frames and collect them in a PNG ZIP.",
  { ...range, Frames: [6, 1, 60, 1] },
);
add(
  "video-to-gif",
  "Video to GIF",
  "Turn a short segment into a looping silent GIF. Up to 180 frames.",
  { ...range, "Maximum width": [480, 64, 960, 1], FPS: [8, 1, 24, 1] },
);
add(
  "gif-frames",
  "GIF Frame Extractor",
  "Extract up to 200 composited GIF frames to a ZIP of PNG files.",
);
section = "Recording";
add(
  "voice-recorder",
  "Voice Recorder",
  "Record from your selected microphone, preview the result and save it.",
);
add(
  "webcam-photo",
  "Webcam Photo",
  "Start the camera, frame a photo and capture a PNG.",
);
add(
  "webcam-recorder",
  "Webcam Recorder",
  "Record video from the camera with optional microphone sound.",
  { Microphone: ["Off", "On"] },
);
add(
  "screen-recorder",
  "Screen Recorder",
  "Choose a tab, window or screen. Shared audio is included when available and selected.",
  { "Request shared audio": ["Off", "On"] },
);
if (typeof module !== "undefined") module.exports = catalog;
