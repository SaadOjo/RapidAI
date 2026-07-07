#!/usr/bin/env python3
import json
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg


def main():
    if len(sys.argv) != 3:
        print(json.dumps({"error": "input and output paths required"}))
        return 2

    input_path = Path(sys.argv[1])
    output_path = Path(sys.argv[2])
    if not input_path.exists():
        print(json.dumps({"error": "input audio file not found"}))
        return 2

    ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()
    command = [
        ffmpeg_path,
        "-y",
        "-nostdin",
        "-i",
        str(input_path),
        "-ar",
        "16000",
        "-ac",
        "1",
        "-f",
        "wav",
        str(output_path),
    ]

    try:
        subprocess.run(command, check=True, capture_output=True)
    except subprocess.CalledProcessError as error:
        stderr = error.stderr.decode(errors="replace") if error.stderr else str(error)
        print(json.dumps({"error": stderr[-1000:]}))
        return error.returncode or 1

    print(json.dumps({"ok": True}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
