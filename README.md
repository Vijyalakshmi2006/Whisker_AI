# Whisker · Cat and dog image classifier

**[Open the live app](https://div68143.github.io/Ai-model/)**

This project uses the original [Teachable Machine model](https://teachablemachine.withgoogle.com/models/4Jr3xtfHU/) and runs predictions in the browser.

## Launch

Run `python start.py` using Python 3.12 and open [the local app](http://127.0.0.1:5010/). On the first run from GitHub the launcher downloads the model, metadata, weights and browser libraries. It checks each file against a pinned SHA-256 digest. Keep the assets directory to reuse the cache.

Upload a JPEG or PNG with a single centered pet. Alternatively, start the camera, grant permission and use Stop camera to release it. The square preview shows what is classified. No image upload service is involved.

## Interpretation

The two scores come from the original Cats and Dogs classes. A leading score below 70% is flagged as uncertain. The model can confidently misclassify other subjects. The scores are not measured test accuracy.

## Dependencies

The launcher uses the Python standard library. The browser loads TensorFlow.js 4.22.0 and Teachable Machine Image 0.8.5 from the local cache. See [third-party notices](NOTICE.md).
