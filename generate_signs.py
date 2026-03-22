"""
Generate placeholder ASL letter images (A-Z) for Samvaad Setu
Uses PIL to create styled letter cards with gradient backgrounds.
"""
import os
import sys

try:
    from PIL import Image, ImageDraw, ImageFont
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

def create_letter_image(letter, output_path, size=280):
    """Create a styled letter image for an ASL alphabet letter."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Color palette per letter range
    colors = [
        (99, 102, 241),   # Indigo
        (139, 92, 246),   # Violet
        (6, 182, 212),    # Cyan
        (16, 185, 129),   # Emerald
        (245, 158, 11),   # Amber
        (239, 68, 68),    # Red
        (236, 72, 153),   # Pink
    ]
    idx = (ord(letter.lower()) - ord('a')) % len(colors)
    r, g, b = colors[idx]

    # Background gradient (approximated)
    for y in range(size):
        factor = y / size
        cr = int(r * (1 - factor * 0.4))
        cg = int(g * (1 - factor * 0.4))
        cb = int(b * (1 - factor * 0.4))
        for x in range(size):
            dist = ((x - size//2)**2 + (y - size//2)**2) ** 0.5
            alpha = min(255, max(0, int(255 - (dist / (size * 0.6)) * 100)))
            img.putpixel((x, y), (cr, cg, cb, alpha))

    # Rounded rect background
    margin = 12
    draw.rounded_rectangle(
        [margin, margin, size - margin, size - margin],
        radius=32,
        fill=(r, g, b, 220)
    )

    # Subtle inner border
    draw.rounded_rectangle(
        [margin+4, margin+4, size - margin - 4, size - margin - 4],
        radius=28,
        outline=(255, 255, 255, 60),
        width=2
    )

    # Letter text
    try:
        font = ImageFont.truetype("arial.ttf", size=int(size * 0.52))
    except:
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", int(size * 0.52))
        except:
            font = ImageFont.load_default()

    ltr = letter.upper()
    bbox = draw.textbbox((0, 0), ltr, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    tx = (size - tw) // 2
    ty = (size - th) // 2 - 10

    # Shadow
    draw.text((tx + 4, ty + 4), ltr, font=font, fill=(0, 0, 0, 80))
    # Main letter
    draw.text((tx, ty), ltr, font=font, fill=(255, 255, 255, 255))

    # Small label at bottom
    try:
        small_font = ImageFont.truetype("arial.ttf", int(size * 0.09))
    except:
        small_font = ImageFont.load_default()

    label = f"ASL: {letter.upper()}"
    lbbox = draw.textbbox((0, 0), label, font=small_font)
    lw = lbbox[2] - lbbox[0]
    draw.text(((size - lw) // 2, size - 46), label, font=small_font, fill=(255, 255, 255, 180))

    # Convert to RGB PNG
    bg = Image.new('RGB', (size, size), (15, 23, 42))
    bg.paste(img, mask=img.split()[3])
    bg.save(output_path, 'PNG')
    return output_path


def main():
    signs_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'signs')
    os.makedirs(signs_dir, exist_ok=True)

    if not HAS_PIL:
        print("PIL not available. Installing...")
        os.system(f"{sys.executable} -m pip install Pillow -q")
        from PIL import Image, ImageDraw, ImageFont
        globals()['Image'] = Image
        globals()['ImageDraw'] = ImageDraw
        globals()['ImageFont'] = ImageFont

    print(f"Generating A-Z sign images in: {signs_dir}")

    for letter in 'abcdefghijklmnopqrstuvwxyz':
        out_path = os.path.join(signs_dir, f"{letter}.png")
        if os.path.exists(out_path):
            print(f"  [skip] {letter}.png already exists")
            continue
        try:
            create_letter_image(letter, out_path)
            print(f"  [ok] Generated {letter}.png")
        except Exception as e:
            print(f"  [err] Failed {letter}: {e}")

    print("\n✅ All letter sign images generated successfully!")
    print(f"   Location: {signs_dir}")


if __name__ == '__main__':
    main()
