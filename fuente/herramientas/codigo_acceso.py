"""Calcula la huella del código de acceso de la página.

Uso:  python fuente/herramientas/codigo_acceso.py 1234
Escribe fuente/datos/acceso.json con la huella (no guarda el código en sí).
Para sacar el código de acceso: dejar la huella vacía ({"hash": ""}) o borrar acceso.json y volver a armar el sitio.

Ojo: esto es un cartel, no una cerradura. El sitio es estático (GitHub Pages) y la comprobación se hace en el
navegador, así que alguien que sepa mirar el código de la página puede saltearla. Sirve para que no entre
cualquiera por casualidad.

La cuenta es la misma que hace la página (cyrb53 en 53 bits, con el prefijo «urq:»).
"""
import json, os, sys

M = 0xFFFFFFFF


def a_base36(n):
    d = '0123456789abcdefghijklmnopqrstuvwxyz'
    if n == 0:
        return '0'
    s = ''
    while n:
        n, r = divmod(n, 36)
        s = d[r] + s
    return s


def huella(codigo):
    texto = 'urq:' + ''.join(codigo.split())
    h1, h2 = 0xdeadbeef, 0x41c6ce57
    for ch in texto:
        c = ord(ch)
        h1 = ((h1 ^ c) * 2654435761) & M
        h2 = ((h2 ^ c) * 1597334677) & M
    h1 = ((h1 ^ (h1 >> 16)) * 2246822507) & M
    h1 ^= ((h2 ^ (h2 >> 13)) * 3266489909) & M
    h2 = ((h2 ^ (h2 >> 16)) * 2246822507) & M
    h2 ^= ((h1 ^ (h1 >> 13)) * 3266489909) & M
    return a_base36(4294967296 * (h2 & 2097151) + h1)


if __name__ == '__main__':
    if len(sys.argv) != 2 or not sys.argv[1].strip():
        sys.exit('Uso: python fuente/herramientas/codigo_acceso.py CODIGO')
    destino = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'datos', 'acceso.json')
    json.dump({'hash': huella(sys.argv[1])}, open(destino, 'w', encoding='utf-8'), indent=2)
    print('Listo: se guardó la huella en', destino)
