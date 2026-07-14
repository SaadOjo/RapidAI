#!/usr/bin/env python3
import json
import os
import sys
import tempfile
from pathlib import Path

import imageio_ffmpeg
import whisper


def write(payload):
    print(json.dumps(payload, ensure_ascii=False), flush=True)


def main():
    ffmpeg_path = Path(imageio_ffmpeg.get_ffmpeg_exe())
    shim_dir = Path(tempfile.gettempdir()) / "sales-demo-ffmpeg"
    shim_dir.mkdir(parents=True, exist_ok=True)
    ffmpeg_shim = shim_dir / "ffmpeg"
    if not ffmpeg_shim.exists():
        ffmpeg_shim.symlink_to(ffmpeg_path)
    os.environ["PATH"] = f"{shim_dir}{os.pathsep}{os.environ.get('PATH', '')}"

    model_name = os.environ.get("LOCAL_WHISPER_MODEL", "small")
    model = whisper.load_model(model_name)
    write({"type": "ready", "model": model_name})

    for line in sys.stdin:
        try:
            request = json.loads(line)
            request_id = request.get("id")
            audio_path = Path(request.get("audioPath", ""))
            if not audio_path.exists():
                write({"id": request_id, "error": "audio file not found"})
                continue

            result = model.transcribe(str(audio_path), language="tr", fp16=False)
            write({"id": request_id, "text": result.get("text", "").strip()})
        except Exception as error:
            write({"id": request.get("id") if "request" in locals() else "", "error": str(error)})

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
