Self-hosted so identity checks never call a third-party CDN.
Folder names carry the library version: next.config.ts serves /vendor/* with a
one-year immutable cache, so upgrade by adding a NEW versioned folder.
- face-api-1.7.15: @vladmandic/face-api 1.7.15 (MIT) — dist/face-api.js + tiny_face_detector, face_landmark_68, face_recognition models
- tesseract-5.1.1: tesseract.js 5.1.1 + tesseract.js-core 5.1.1 LSTM builds (Apache-2.0), eng 4.0.0_best_int traineddata
