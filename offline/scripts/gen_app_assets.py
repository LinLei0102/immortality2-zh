import os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT = "C:/Windows/Fonts/msyhbd.ttc"
GOLD = (232, 190, 105, 255)
GOLD_SOFT = (222, 176, 84, 255)
DARK = (15, 17, 21, 255)


def fit(draw, text, target_w, target_h, font_path=FONT):
    size = 10
    best = None
    while size < 1200:
        f = ImageFont.truetype(font_path, size)
        bb = draw.textbbox((0, 0), text, font=f)
        w, h = bb[2] - bb[0], bb[3] - bb[1]
        if w > target_w or h > target_h:
            break
        best = (f, bb, w, h)
        size += 4
    return best


def render_emblem(size, transparent=False, inset=0.0):
    """返回 size×size 的图层：可选深色圆角底 + 金环 + 不朽 II"""
    S = size
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if not transparent:
        radius = int(S * 0.22)
        d.rounded_rectangle([0, 0, S - 1, S - 1], radius=radius, fill=DARK)
        glow = Image.new("L", (S, S), 0)
        gd = ImageDraw.Draw(glow)
        cx, cy = S * 0.5, S * 0.46
        for i in range(120, 0, -1):
            r = int(S * 0.52 * i / 120)
            gd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=int(60 * (1 - i / 120) ** 1.4))
        glow = glow.filter(ImageFilter.GaussianBlur(max(1, S // 28)))
        gold = Image.new("RGBA", (S, S), GOLD_SOFT)
        img = Image.composite(gold, img, glow.point(lambda p: int(p * 0.55)))
        img = Image.alpha_composite(Image.new("RGBA", (S, S), (0, 0, 0, 0)), img)
        d = ImageDraw.Draw(img)

    k = 1.0 - inset
    def sc(v):
        return S * (0.5 + (v - 0.5) * k)

    ring_w = max(1, int(S * 0.028 * k))
    m = sc(0.135)
    d.ellipse([m, m, S - m, S - m], outline=GOLD, width=ring_w)
    m2 = sc(0.175)
    d.ellipse([m2, m2, S - m2, S - m2], outline=(232, 190, 105, 110), width=max(1, int(S * 0.006 * k)))

    cap_w = S * 0.52 * k
    f, bb, w, h = fit(d, "不朽", cap_w, S * 0.30 * k)
    x = (S - w) / 2 - bb[0]
    y = S * (0.5 + (0.475 - 0.5) * k) - h / 2 - bb[1]
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.text((x, y + max(1, S * 0.006)), "不朽", font=f, fill=(0, 0, 0, 170))
    shadow = shadow.filter(ImageFilter.GaussianBlur(max(1, S // 100)))
    img = Image.alpha_composite(img, shadow)
    d = ImageDraw.Draw(img)
    d.text((x, y), "不朽", font=f, fill=(255, 228, 160, 255))

    f2, bb2, w2, h2 = fit(d, "II", S * 0.10 * k, S * 0.09 * k)
    x2 = (S - w2) / 2 - bb2[0]
    y2 = S * (0.5 + (0.685 - 0.5) * k) - h2 / 2 - bb2[1]
    d.text((x2, y2), "II", font=f2, fill=(232, 190, 105, 220))
    return img


def save(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)


base = "offline/desktop/build"
save(render_emblem(1024), base + "/icon-1024.png")
ico = render_emblem(1024)
ico.save(base + "/icon.ico", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
save(render_emblem(1024, transparent=True, inset=0.12), base + "/icon-foreground-1024.png")

# Android launcher icons
res = "offline/mobile/android/app/src/main/res"
densities = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
for name, px in densities.items():
    full = render_emblem(px * 4).resize((px, px), Image.LANCZOS)
    save(full, f"{res}/mipmap-{name}/ic_launcher.png")
    # round
    mask = Image.new("L", (px * 4, px * 4), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, px * 4 - 1, px * 4 - 1], fill=255)
    round_img = full.copy()
    round_img.putalpha(mask.resize((px, px), Image.LANCZOS))
    save(round_img, f"{res}/mipmap-{name}/ic_launcher_round.png")
    fg_px = int(px * 108 / 48)
    fg = render_emblem(fg_px * 4, transparent=True, inset=0.12).resize((fg_px, fg_px), Image.LANCZOS)
    save(fg, f"{res}/mipmap-{name}/ic_launcher_foreground.png")

# Splash screens
splash_sizes = {
    "drawable": (1080, 1920),
    "drawable-port-mdpi": (320, 480), "drawable-port-hdpi": (480, 800),
    "drawable-port-xhdpi": (720, 1280), "drawable-port-xxhdpi": (960, 1600),
    "drawable-port-xxxhdpi": (1280, 1920),
    "drawable-land-mdpi": (480, 320), "drawable-land-hdpi": (800, 480),
    "drawable-land-xhdpi": (1280, 720), "drawable-land-xxhdpi": (1600, 960),
    "drawable-land-xxxhdpi": (1920, 1280),
}
for folder, (w, h) in splash_sizes.items():
    canvas = Image.new("RGBA", (w, h), DARK)
    emblem_px = int(min(w, h) * 0.34)
    emblem = render_emblem(emblem_px * 2).resize((emblem_px, emblem_px), Image.LANCZOS)
    canvas.alpha_composite(emblem, ((w - emblem_px) // 2, (h - emblem_px) // 2))
    save(canvas, f"{res}/{folder}/splash.png")

print("assets done")
