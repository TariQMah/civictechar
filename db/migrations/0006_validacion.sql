-- Validación de los proyectos "Sin revisar" (30 nov 2026).
-- Solo se marca estado/fecha donde hubo evidencia pública reciente; el resto queda Sin revisar.
-- Fernando Pais, recopilación desde 2013; citado en 2024
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://www.santafemibarrio.com.ar' where slug = 'santa-fe-mi-barrio';
-- balance presentado 2025; sin URL pública encontrada
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Concejales Jorgelina Mudallel y Jorge Fernández' where slug = 'mapa-de-reclamos-ciudadanos';
-- mapa de 110 microbasurales, campaña sin actividad reciente
update projects set status = 'Archivado', reviewed_on = '2026-11-30', maker = 'RedCicladores (espacio Igualdad)' where slug = 'mapa-de-microbasurales';
-- lanzado abr 2024; ICV-50 Ciudades 2025
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://www.fhuc.unl.edu.ar/geoportal/' where slug = 'geoportal-socio-territorial';
-- web dentro de concejosantafe.gov.ar; relanzado mar 2026, 250 oferentes
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Concejo Municipal de Santa Fe' where slug = 'yo-resuelvo';
-- licitación 2025; app en desarrollo
update projects set status = 'Prototipo', reviewed_on = '2026-11-30' where slug = 'la-muni-en-tu-celu';
-- Programa Ciencia Ciudadana en la Escuela: tubos pasivos en 57 escuelas
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'PNUD y Ministerio de Educación de la Ciudad' where slug = 'calidad-del-aire-en-escuelas-portenas';
-- nació 2017, relanzada 2021; sin actividad reciente
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Instituto Federal de Gobierno (UCC)' where slug = 'reporta-ciudad';
-- desde 2021, ahora 'Vecino Digital (ex App Ciudadana)'; denuncias de mal estacionamiento 2025
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'app-ciudadana';
-- indicadores 2019, libro 2021
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Red Mar del Plata Entre Todos y UNMdP' where slug = 'playas-sostenibles';
-- plataforma ¿Qué Pasa, Riachuelo?; proyecto UE Horizon 2020 terminado
update projects set status = 'Archivado', reviewed_on = '2026-11-30', maker = 'CENIT (UNSAM) y FARN' where slug = 'coact';
-- +2.600 registros; nota jun 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'INECOA (CONICET-UNJu)' where slug = 'tucanes-en-mi-jujuy';
-- consolidado 2025; postulado premio OIDP 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Municipalidad de la Ciudad de Mendoza' where slug = 'geoportal-ciudadano';
-- unidos-construimos: SIN EVIDENCIA en la web; dejar Sin revisar
-- nació de posteo viral; suma podas y presión de agua
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Ciudad Futura (Caren Tepp)' where slug = 'mapa-de-calles-rotas-de-rosario';
-- Google My Maps, ago 2023; sin novedades
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Vecinos de zona sur (''Alerta vecinos zona sur'')' where slug = 'mapa-vecinal-del-delito';
-- lanzado 16 nov 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'ISHIR (CONICET-UNR) y Programa Malvinas y Atlántico Sur (FHyA-UNR)' where slug = 'mapa-de-homenajes-a-malvinas';
-- piloto previsto en Tafí Viejo, 2023
update projects set status = 'Prototipo', reviewed_on = '2026-11-30', maker = 'Equipo emprendedor UTN-FRT (Patricio Mitrovich)' where slug = 'separapp';
-- lanzada mar 2025, Android
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Municipalidad de San Miguel de Tucumán y Banco Macro' where slug = 'ciudad-smt';
-- reemplazada por la app 'Muni Salta' (2024)
update projects set status = 'Archivado', reviewed_on = '2026-11-30' where slug = 'salta-activa';
-- tucalerta: sitio responde (reportes de inundaciones y cortes de luz); sin autor ni fecha visibles; dejar Sin revisar
-- lanzada jul 2026; app + línea 147
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'cerca';
-- vla-real: SIN EVIDENCIA en la web
-- Mapa Interactivo Técnico de Espacios Naturales y Verdes, presentado jul 2023
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'COPADE (Gobierno del Neuquén)' where slug = 'maiten';
-- programa vigente en rionegro.gov.ar
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'mapa-tecnologico-rionegrino';
-- nació 2020 (Puerto Madryn), actualizado 2024
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://www.mapadelasolidaridad.cenpat-conicet.gob.ar', maker = 'CCT CONICET-CENPAT' where slug = 'mapa-de-la-solidaridad';
-- mapa de donaciones por las inundaciones de 2015, hecho en 22 h
update projects set status = 'Archivado', reviewed_on = '2026-11-30' where slug = 'acasedona';
-- web + app Android de mascotas perdidas; dice +150 mascotas devueltas y +50 localidades
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'chicho-ar';
-- 302 biografías por lugar de nacimiento
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Estudiantes de Trabajo Social (FTS-UNER)' where slug = 'mapa-de-entrerrianos-desaparecidos';
-- tesis UCP; IA para moderar, puntos y mascotas perdidas; nov 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'God Studio (Octavio Duarte, Facundo Díaz Méndez, Gastón Reyna)' where slug = 'reporty';
-- +125 mil visitas el primer mes; sumó Iguazú–Foz (oct 2026)
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'puenty';
-- mi-barrio-puntano: SIN EVIDENCIA en la web
-- buzones 2018 + web 2019; sin novedades recientes
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Ministerio de Seguridad de Jujuy' where slug = 'el-vecino-avisa';
-- juntas-nos-cuidamos: existe (app de la concejala Katia Blanc, Resistencia) pero sin fecha ni estado actual
-- creada por ordenanza nov 2021
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Municipalidad de Santa Rosa (Dirección de Innovación)' where slug = 'ide-santa-rosa';
-- app de realidad aumentada, lanzada nov 2019; sigue en la web de Turismo Ushuaia
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://waia.untdf.edu.ar' where slug = 'waia';
-- existe en App Store (© 2020); sin datos de actividad reciente
update projects set maker = 'Municipalidad de Río Grande' where slug = 'rga-ciudadana';
-- cuenta de X de la pandemia (2020) que mapeaba controles policiales
update projects set status = 'Archivado', reviewed_on = '2026-11-30' where slug = 'hayuncontrol';
-- lanzada jun 2026 por el gobernador Elías Suárez
update projects set status = 'Activo', reviewed_on = '2026-11-30', maker = 'Gobierno de Santiago del Estero (CIIDSE)' where slug = 'serviciosgo';
-- en el informe de gestión 2024; meta de 5.000 árboles superada
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'app-de-arbolado';
-- mi-corrientes: anunciada ~2021-22; sin datos de uso actual
-- mapa impreso presentado en 2015
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Adolescentes del barrio y TURBA (Talleres de Urbanismo Barrial)' where slug = 'mapa-abierto-de-la-villa-31';
-- app de 2020 para denunciar viviendas ociosas y desalojos
update projects set status = 'Pausado', reviewed_on = '2026-11-30', maker = 'Observatorio del Derecho a la Ciudad, MP La Dignidad y Destapiadas.org' where slug = 'habitapp';
-- eter: R'lyeh Hacklab existe, pero no aparece ETER en la web
-- +1.300 recursos; relanzado ene 2026
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://buenosaires.gob.ar/vicejefatura/ba-discapacidad/mapa-colaborativo-ba', maker = 'Subsecretaría de Discapacidad de la Ciudad (BA Discapacidad)' where slug = 'mapa-colaborativo-ba';
-- se arma por elección; última edición documentada 2021
update projects set status = 'Pausado', reviewed_on = '2026-11-30', url = 'https://www.yovotoinformado.org' where slug = 'yo-voto-informado';
-- desde 2013; últimas entradas visibles de la pandemia
update projects set status = 'Pausado', reviewed_on = '2026-11-30', url = 'https://chequeado.com/colectivo' where slug = 'chequeo-colectivo';
-- tuits-borrados: lanzado por Chequeado sobre Politwoops; sin evidencia de que siga andando tras los cambios de la API de X
-- congreso-interactivo: SIN EVIDENCIA; sí existen comovoto.dev.ar (Rodrigo Quiroga) y Data CP (UBA)
-- +50 mil visitas mensuales; convenio CONICET-UCA desde 2019
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://poblaciones.org' where slug = 'poblaciones';
-- cazadores-de-crecidas: citado por PNUD (2022) pero sin responsable ni sitio
-- dinero-y-politica: SIN EVIDENCIA de un proyecto con ese nombre
-- mapa-de-transparencia-del-estado: la URL de Railway no respondió al chequeo
-- geovin: app de CEPAVE confirmada, pero sin novedades recientes
-- v2 documentada en 2023; datos abiertos en la web del ILPLA
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'caza-mosquitos';
-- campaña de mejoramiento participativo de tomate 2024-25
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'bioleft';
-- herramienta de sesgos en IA en español; talleres 2023
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'edia';
-- nodo argentino de iNaturalist
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'argentinat';
-- portal regional de eBird
update projects set status = 'Activo', reviewed_on = '2026-11-30' where slug = 'ebird-argentina';
-- portal-de-zonas-inundadas: anunciado por el Gobierno de Mendoza; sin fecha ni URL del portal
-- el dominio redirige al listado público
update projects set status = 'Activo', reviewed_on = '2026-11-30', url = 'https://cortesdecalles.sanjuan.gob.ar/cortes/publico.php' where slug = 'cortes-de-calle';
-- 0 gateways online; últimas publicaciones 2019-2020
update projects set status = 'Pausado', reviewed_on = '2026-11-30' where slug = 'the-things-network-santa-rosa';
