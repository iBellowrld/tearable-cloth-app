"""Resize app icon into all Android mipmap densities and replace defaults.
Generates standard PNGs + proper adaptive icon foregrounds."""

import os
import math
from PIL import Image

SRC = r"C:\Users\USER\Desktop\Tearable pkg\app iccon.png"
BASE = r"android\app\src\main\res"

SIZES = {
    "mdpi": 48,
    "hdpi": 72,
    "xhdpi": 96,
    "xxhdpi": 144,
    "xxxhdpi": 192,
}

# Adaptive icon foreground safe zone: ~66.67% of icon canvas (108dp of 108dp)
FOREGROUND_RATIO = 0.6667


def make_foreground(src_icon, canvas_size):
    """Create a transparent foreground PNG with icon centered in safe zone."""
    fg_size = math.floor(canvas_size * FOREGROUND_RATIO)

    # Ensure even dimensions for centering
    if fg_size % 2 != 0:
        fg_size -= 1

    # Scale source icon to fit within the foreground safe zone
    icon_scaled = src_icon.resize((fg_size, fg_size), Image.LANCZOS)

    # Create transparent canvas at full mipmap size
    fg = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))

    # Center the icon on the transparent canvas
    offset = (canvas_size - fg_size) // 2
    fg.paste(icon_scaled, (offset, offset), icon_scaled)

    return fg


def main():
    src = Image.open(SRC).convert("RGBA")

    # 1) Standard mipmap PNGs (legacy + round)
    for density, size in SIZES.items():
        mipmap = os.path.join(BASE, f"mipmap-{density}")
        os.makedirs(mipmap, exist_ok=True)
        resized = src.resize((size, size), Image.LANCZOS)
        for name in ("ic_launcher.png", "ic_launcher_round.png"):
            path = os.path.join(mipmap, name)
            resized.save(path, "PNG")
            print(f"  wrote {path}  ({size}x{size})")

    # 2) Adaptive icon foreground PNGs (transparent, centered)
    for density, size in SIZES.items():
        mipmap = os.path.join(BASE, f"mipmap-{density}")
        fg = make_foreground(src, size)
        fg_path = os.path.join(mipmap, "ic_launcher_foreground.png")
        fg.save(fg_path, "PNG")
        print(f"  wrote {fg_path}  ({size}x{size}, transparent bg)")

    print("Done - all mipmap icons + adaptive foregrounds generated")


if __name__ == "__main__":
    main()