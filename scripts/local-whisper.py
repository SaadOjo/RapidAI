#!/usr/bin/env python3
import json
import os
import sys
import tempfile
from pathlib import Path

import imageio_ffmpeg
import whisper


def main():
    if len(sys.argv) != 2:
        print(json.dumps({"error": "audio path required"}))
        return 2

    audio_path = Path(sys.argv[1])
    if not audio_path.exists():
        print(json.dumps({"error": "audio file not found"}))
        return 2

    ffmpeg_path = Path(imageio_ffmpeg.get_ffmpeg_exe())
    shim_dir = Path(tempfile.gettempdir()) / "sales-demo-ffmpeg"
    shim_dir.mkdir(parents=True, exist_ok=True)
    ffmpeg_shim = shim_dir / "ffmpeg"
    if not ffmpeg_shim.exists():
      ffmpeg_shim.symlink_to(ffmpeg_path)
    os.environ["PATH"] = f"{shim_dir}{os.pathsep}{os.environ.get('PATH', '')}"

    model_name = os.environ.get("LOCAL_WHISPER_MODEL", "small")
    model = whisper.load_model(model_name)
    result = model.transcribe(str(audio_path), language="tr", fp16=False)

    print(json.dumps({"text": result.get("text", "").strip()}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
