# Retratos de las personas demo

Estas caras **no son de personas reales**. Son retratos generados con IA para los datos de prueba (`demo.json`), uno por usuario demo (`<usuario>.jpg`).

- Modelo: FLUX.1-schnell, de Black Forest Labs, con licencia Apache 2.0. Las imágenes que genera se pueden usar libremente.
- Dónde se generaron:
  - `rosa` y `wilfredo`: en el espacio público del modelo en Hugging Face;
  - el resto: en AI Horde, una red comunitaria que corre el mismo modelo.
- Formato: 768 × 768 px, JPG.
- Se describió a cada persona según su ficha demo (edad aproximada, región, ropa y el paisaje de su lugar), con estilo de foto de perfil.
- `DatosDemo` los carga como foto de perfil a quien todavía no tiene una.

Solo se usan con los perfiles `dev` y `demo` (el entorno que se le muestra al cliente). En el entorno público no hay caras de prueba: cada persona sube su propia foto.
