#!/bin/bash
# Generate PWA icons from SVG
# Requires: ImageMagick (brew install imagemagick)

set -e

ICONS_DIR="public/icons"
SVG_FILE="$ICONS_DIR/icon.svg"

echo "🖼️ Generating PWA icons..."

# Check if ImageMagick is installed
if ! command -v magick &> /dev/null && ! command -v convert &> /dev/null; then
    echo "⚠️ ImageMagick not found. Creating placeholder icons..."

    # Create simple placeholder PNG files with base64 encoded 1x1 teal pixel
    for SIZE in 72 96 128 144 152 192 384 512; do
        # Create a simple colored placeholder (this is a minimal approach)
        echo "Creating placeholder icon-${SIZE}.png"

        # Use Python to create placeholder if available
        if command -v python3 &> /dev/null; then
            python3 << PYEOF
import base64
import zlib
import struct

def create_png(width, height, color=(0, 128, 128)):
    """Create a simple solid color PNG"""
    def png_chunk(chunk_type, data):
        chunk_len = struct.pack('>I', len(data))
        chunk_crc = struct.pack('>I', zlib.crc32(chunk_type + data) & 0xffffffff)
        return chunk_len + chunk_type + data + chunk_crc

    # PNG signature
    signature = b'\x89PNG\r\n\x1a\n'

    # IHDR chunk
    ihdr_data = struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)
    ihdr = png_chunk(b'IHDR', ihdr_data)

    # IDAT chunk (image data)
    raw_data = b''
    for y in range(height):
        raw_data += b'\x00'  # filter byte
        for x in range(width):
            raw_data += bytes(color)
    compressed = zlib.compress(raw_data, 9)
    idat = png_chunk(b'IDAT', compressed)

    # IEND chunk
    iend = png_chunk(b'IEND', b'')

    return signature + ihdr + idat + iend

# Generate icon
png_data = create_png(${SIZE}, ${SIZE}, (0, 128, 128))
with open('$ICONS_DIR/icon-${SIZE}.png', 'wb') as f:
    f.write(png_data)
PYEOF
        else
            # Fallback: create an empty file (will need manual replacement)
            touch "$ICONS_DIR/icon-${SIZE}.png"
        fi
    done

    echo "✅ Placeholder icons created"
    echo "   For better icons, install ImageMagick: brew install imagemagick"
    exit 0
fi

# Convert SVG to various PNG sizes
CONVERTER="magick"
if ! command -v magick &> /dev/null; then
    CONVERTER="convert"
fi

SIZES="72 96 128 144 152 192 384 512"

for SIZE in $SIZES; do
    echo "  Creating icon-${SIZE}.png"
    $CONVERTER -background none -resize ${SIZE}x${SIZE} "$SVG_FILE" "$ICONS_DIR/icon-${SIZE}.png"
done

echo "✅ Icons generated successfully!"
ls -la "$ICONS_DIR"/*.png
