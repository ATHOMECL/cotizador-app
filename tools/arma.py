"""Convierte la página del Cotizador (artefacto) en la página de la app.
uso: python3 tools/arma.py artefacto.html salida.html clave_publica"""
import re,sys,os
T=lambda f:open(os.path.join(os.path.dirname(__file__),f),encoding='utf-8').read()
s=open(sys.argv[1],encoding='utf-8').read()
def r(x,y,n=1):
    global s
    assert s.count(x)==n,(s.count(x),x[:100]); s=s.replace(x,y)
r('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;800&display=swap">',T('fuentes.html'))
s=re.sub(r'<meta name="claude:search"[^>]*>\n?','',s);s=re.sub(r'<claude-share[^>]*></claude-share>','',s)
r('<button data-t="cos" hidden>Costos</button><button data-t="mer" hidden>Mercado</button>','<button data-t="aj">Ajustes</button>')
s,n=re.subn(r'<script src="https://cdnjs[^"]*jspdf[^"]*"></script>','<script src="jspdf.js"></script>',s);assert n==1
# textos propios de la app
r('Saca o elige una foto del lugar y describe lo que quiere el cliente. Se propone un diseño y se marca sobre la foto. Si ya tienes un montaje hecho, agrégalo aquí: reemplaza a la foto de muestra de esta obra en el JPG y el PDF.','Saca o elige una foto del lugar y describe lo que quiere el cliente. Si ya tienes un montaje hecho, agrégalo aquí: reemplaza a la foto de muestra de esta obra en el JPG y el PDF.')
r('<h2>Foto y diseño preliminar</h2>','<h2>Foto del lugar y montaje</h2>')
r('<button id="ia" class="pri">','<button id="ia" hidden>')
r('<p id="wn" style="font-weight:600"></p>','<p id="wn" hidden></p>')
r('<a class="btn pri" id="wa" target="_blank" rel="noopener">Enviar por WhatsApp</a>','<a class="btn pri" id="wa" href="#">Enviar por WhatsApp Business</a>')
r('<button id="pdf">Descargar PDF</button>','<button id="pdf">Guardar PDF</button>')
r('<a class="btn" id="gm" target="_blank" rel="noopener">Enviar con Gmail</a><a class="btn" id="ml">Otro correo</a>','<a id="gm" hidden></a><a class="btn" id="ml" href="#">Enviar por correo con PDF</a>')
r('Para mandar también la imagen: guárdala, abre WhatsApp y adjúntala con el clip. WhatsApp no deja que una página adjunte archivos sola.','Se abre WhatsApp Business con la imagen de la cotización ya adjunta. Revisa el contacto y envía.')
r('<div id="mer" class="pg" hidden></div>','<div id="mer" class="pg" hidden></div>\n'+T('ajustes.html'))

r("<h2>No se pudieron cargar los precios</h2><p>Abre esta página con tu sesión de Claude iniciada y con acceso compartido por At home. Luego vuelve a intentarlo.</p>","<h2>Escribe la clave del equipo</h2><p>Pídesela a At home. Se escribe una sola vez y con ella se descargan los precios.</p><label style=\"margin-top:14px\">Clave<input id=\"upc0\" autocomplete=\"off\" autocapitalize=\"characters\" spellcheck=\"false\"></label><div class=\"row\" style=\"margin-top:12px\"><button class=\"pri\" id=\"upg0\">Entrar</button></div><p id=\"upe0\" style=\"margin-top:12px\" role=\"status\"></p>")
r('<script src="fotos.js"></script>','<script src="fotos.js"></script>\n<script src="nacl.js"></script>\n<script>\n'+T('capa.js').replace('__PUB__',sys.argv[3])+'</script>')
assert 'https://fonts' not in s and 'claude-share' not in s
open(sys.argv[2],'w',encoding='utf-8').write(s)
