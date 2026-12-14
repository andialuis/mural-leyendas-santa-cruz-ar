"""
Genera un código QR en PNG listo para imprimir y pegar junto al mural.
Uso: python generar_qr.py https://tu-url-publicada.vercel.app
"""
import sys, os, qrcode

url = sys.argv[1] if len(sys.argv) > 1 else "https://andialuis.github.io/mural-leyendas-santa-cruz-ar/"
out = os.path.join(os.path.dirname(__file__), "QR_Mural_AR.png")

qr = qrcode.QRCode(version=2, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=14, border=4)
qr.add_data(url)
qr.make(fit=True)
img = qr.make_image(fill_color="#064e3b", back_color="#ffffff")
img.save(out)
print(f"QR generado en: {out} -> {url}")
