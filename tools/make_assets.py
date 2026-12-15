#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): caderneta de poupança
com capa verde, extrato pautado e carimbo, com os dados reais da demo.
O GIF anima o saldo contando e o carimbo descendo."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 820, 460
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
SERIF_B = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"


def fonte(tam, bold=False):
    try:
        return ImageFont.truetype(SERIF_B if bold else SERIF, tam)
    except OSError:
        return ImageFont.load_default()


LINHAS = [
    ("05/12 · Salário", "+ R$ 8.500,00", (30, 122, 60)),
    ("10/12 · Aluguel", "- R$ 2.200,00", (163, 59, 46)),
    ("08/12 · Mercado do mês", "- R$ 1.100,00", (163, 59, 46)),
    ("05/12 · Reserva de emergência", "- R$ 1.500,00", (163, 59, 46)),
    ("12/12 · Cinema e jantar", "- R$ 600,00", (163, 59, 46)),
    ("09/12 · Transporte + assinaturas", "- R$ 570,00", (163, 59, 46)),
]


def brl(v):
    return "R$ " + f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def cena(t):
    """t em 0..1: progresso da animação (saldo contando + carimbo)."""
    img = Image.new("RGB", (W, H), (60, 74, 58))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([60, 24, 760, 436], 14, fill=(246, 248, 236), outline=(201, 212, 174), width=2)
    # capa
    d.rounded_rectangle([60, 24, 760, 118], 14, fill=(30, 86, 49))
    d.rectangle([60, 100, 760, 118], fill=(30, 86, 49))
    d.line([60, 118, 760, 118], fill=(201, 162, 39), width=4)
    d.text((92, 42), "CADERNETA", font=fonte(32, True), fill=(242, 232, 201))
    d.text((92, 84), "ARA 522 · Finanças Pessoais · conta local nº 522", font=fonte(15), fill=(217, 228, 200))
    d.rounded_rectangle([600, 44, 728, 82], 6, outline=(201, 162, 39), width=2)
    d.text((664, 63), "nº 522", font=fonte(18, True), fill=(242, 232, 201), anchor="mm")
    # extrato pautado
    for y in range(158, 360, 30):
        d.line([92, y, 728, y], fill=(223, 232, 204), width=1)
    y = 134
    for historico, valor, cor in LINHAS:
        d.text((92, y), historico, font=fonte(17), fill=(29, 58, 42))
        d.text((728, y), valor, font=fonte(17), fill=cor, anchor="ra")
        y += 30
    d.line([92, y + 2, 728, y + 2], fill=(29, 58, 42), width=3)
    saldo = 2530.0 * t
    d.text((92, y + 12), "Saldo do mês", font=fonte(19, True), fill=(29, 58, 42))
    d.text((728, y + 12), brl(saldo), font=fonte(19, True), fill=(29, 58, 42), anchor="ra")
    d.text((92, y + 44), "Poupança 29,8% · reserva 40,0% · 12 meses", font=fonte(15), fill=(76, 102, 83))
    # carimbo descendo
    escala = 1.6 - 0.6 * t
    carimbo = Image.new("RGBA", (230, 72), (0, 0, 0, 0))
    cd = ImageDraw.Draw(carimbo)
    cd.rounded_rectangle([4, 4, 226, 68], 10, outline=(46, 107, 70, 230), width=5)
    cd.rounded_rectangle([13, 13, 217, 59], 8, outline=(46, 107, 70, 230), width=2)
    cd.text((115, 36), "CONFERIDO · 522", font=fonte(19, True), fill=(46, 107, 70, 230), anchor="mm")
    carimbo = carimbo.resize((int(230 * escala), int(72 * escala)))
    carimbo = carimbo.rotate(6, expand=True, resample=Image.BICUBIC)
    img.paste(carimbo, (486, 352), carimbo)
    d = ImageDraw.Draw(img)
    d.text((92, 414), "Não é recomendação de investimento · 127.0.0.1:5220", font=fonte(13), fill=(107, 125, 92))
    return img


def main():
    os.makedirs(os.path.join(ROOT, "assets"), exist_ok=True)
    cena(1.0).save(os.path.join(ROOT, "assets", "print.png"))
    quadros = [cena(i / 11) for i in range(12)]
    quadros[0].save(os.path.join(ROOT, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=140, loop=0)
    print("assets gerados: print.png, demo.gif (12 quadros)")


if __name__ == "__main__":
    main()
