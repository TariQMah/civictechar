-- Primeros problemas de la sección "Problemas sin resolver", tomados de reclamos de vecinos publicados en la prensa local (2026).
-- Solo se cargan si la tabla está vacía y ya están las provincias (en una base nueva los carga el seed).
insert into problems (title, description, province_id, city, tema, review, published_at)
select * from (values
  ('Saber cuándo pasa el colectivo en Plottier',
   'Las frecuencias no se cumplen y no hay una app confiable para consultar horarios y recorridos. Los usuarios piden una herramienta con información actualizada.',
   'neuquen', 'Plottier', 'Transporte', 'publicado'::review_state, now()),
  ('Horarios reales del colectivo entre El Rodeo y la Capital',
   'Los horarios son irregulares y hay pocas frecuencias. Quienes viajan por trabajo o por salud no pueden organizarse.',
   'catamarca', 'El Rodeo', 'Transporte', 'publicado'::review_state, now() - interval '1 hour'),
  ('Qué colectivos funcionan el fin de semana en Calingasta',
   'Los fines de semana no hay servicio y hay quienes caminan kilómetros para llegar al trabajo. Falta información clara sobre qué opciones existen.',
   'san-juan', 'Calingasta', 'Transporte', 'publicado'::review_state, now() - interval '2 hours'),
  ('Farmacias de turno que estén abiertas de verdad',
   'Vecinos llegan a la farmacia que figura de turno y la encuentran cerrada. Un listado confirmado y en mapa, con forma de reportar si no atiende.',
   'cordoba', 'San Francisco', 'Salud', 'publicado'::review_state, now() - interval '3 hours'),
  ('Horarios del interurbano a Los Nogales y Timbó Viejo',
   'Redujeron horarios del interurbano y los vecinos se enteran en la parada. Que los cambios se publiquen y se puedan consultar desde el celular.',
   'tucuman', 'Los Nogales', 'Transporte', 'publicado'::review_state, now() - interval '4 hours'),
  ('A quién reclamar por el colectivo en Oberá',
   'No hay oficina ni un canal claro para reclamar a la empresa, y los horarios no se coordinan con el sistema metropolitano. Un lugar para reportar y seguir los reclamos.',
   'misiones', 'Oberá', 'Transporte', 'publicado'::review_state, now() - interval '5 hours')
) as v(title, description, province_id, city, tema, review, published_at)
where not exists (select 1 from problems) and exists (select 1 from provinces);
