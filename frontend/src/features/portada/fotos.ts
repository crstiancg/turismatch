import type { StaticImageData } from "next/image";
import amazonasGocta from "./fotos/amazonas-gocta.jpg";
import amazonasKuelap from "./fotos/amazonas-kuelap.jpg";
import ancashLaguna69 from "./fotos/ancash-laguna-69.jpg";
import ancashParon from "./fotos/ancash-paron.jpg";
import arequipaCondor from "./fotos/arequipa-condor.jpg";
import arequipaMisti from "./fotos/arequipa-misti.jpg";
import arequipaSantaCatalina from "./fotos/arequipa-santa-catalina.jpg";
import cuscoCompania from "./fotos/cusco-compania.jpg";
import cuscoMachuPicchu from "./fotos/cusco-machu-picchu.jpg";
import cuscoMaras from "./fotos/cusco-maras.jpg";
import cuscoVinicunca from "./fotos/cusco-vinicunca.jpg";
import icaHuacachina from "./fotos/ica-huacachina.jpg";
import icaNazca from "./fotos/ica-nazca.jpg";
import icaParacas from "./fotos/ica-paracas.jpg";
import limaBarranco from "./fotos/lima-barranco.jpg";
import limaCeviche from "./fotos/lima-ceviche.jpg";
import limaCostaVerde from "./fotos/lima-costa-verde.jpg";
import punoAmantani from "./fotos/amantani-atardecer.jpg";
import punoLlachon from "./fotos/llachon-peninsula.jpg";
import punoTaquile from "./fotos/taquile-terrazas.jpg";
import punoUros from "./fotos/uros-islas.jpg";
import selvaGuacamayos from "./fotos/selva-guacamayos.jpg";
import selvaRana from "./fotos/selva-rana.jpg";
import selvaRio from "./fotos/selva-rio.jpg";

/**
 * Fotos fijas de la portada: lugares reales del Perú, de Wikimedia Commons. Su licencia pide el crédito, que va junto a
 * cada región y en el pie. Para cambiar una (p. ej. por una imagen hecha con IA), se reemplaza el archivo en `fotos/` y se
 * corrige su crédito aquí.
 */
export type FotoPortada = { imagen: StaticImageData; autor: string; licencia: string; fuente: string };

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export const FOTOS = {
  cuscoMachuPicchu: { imagen: cuscoMachuPicchu, autor: "Jorge Castro Ruso", licencia: "CC BY-SA 2.0", fuente: `${COMMONS}Machu_Picchu_Panorama_2025.jpg` },
  cuscoVinicunca: { imagen: cuscoVinicunca, autor: "Yifan Wang", licencia: "CC BY 2.0", fuente: `${COMMONS}Vinicunca,_Rainbow_Mountain.jpg` },
  cuscoMaras: { imagen: cuscoMaras, autor: "Diego Delso", licencia: "CC BY-SA 4.0", fuente: `${COMMONS}Salineras_de_Maras,_Maras,_Per%C3%BA,_2015-07-30,_DD_17.JPG` },
  cuscoCompania: {
    imagen: cuscoCompania,
    autor: "Diego Delso",
    licencia: "CC BY-SA 4.0",
    fuente: `${COMMONS}Iglesia_de_la_Compa%C3%B1%C3%ADa_de_Jes%C3%BAs,_Plaza_de_Armas,_Cusco,_Per%C3%BA,_2015-07-31,_DD_51.JPG`,
  },
  punoTaquile: { imagen: punoTaquile, autor: "Unukorno", licencia: "CC BY 3.0", fuente: `${COMMONS}Peru_Isla_Taquile.jpg` },
  punoLlachon: { imagen: punoLlachon, autor: "BillieQP", licencia: "CC BY-SA 4.0", fuente: `${COMMONS}Vista_de_ccotos.jpg` },
  punoAmantani: { imagen: punoAmantani, autor: "Abelchristian111", licencia: "CC BY 4.0", fuente: `${COMMONS}Atardecer_en_el_Apu_Pachatata,_2023.jpg` },
  punoUros: {
    imagen: punoUros,
    autor: "Diego Delso",
    licencia: "CC BY-SA 4.0",
    fuente: `${COMMONS}Islas_flotantes_de_los_Uros,_Lago_Titicaca,_Per%C3%BA,_2015-08-01,_DD_44-48_PAN.jpg`,
  },
  arequipaSantaCatalina: {
    imagen: arequipaSantaCatalina,
    autor: "Josep M. Gracia",
    licencia: "CC BY-SA 4.0",
    fuente: `${COMMONS}ARE_-_Blue_corridor_in_Santa_Catalina_Monastery,_Arequipa,_Peru,_2013.jpg`,
  },
  arequipaCondor: { imagen: arequipaCondor, autor: "Thomas Fuhrmann", licencia: "CC BY-SA 4.0", fuente: `${COMMONS}Andean_condor_(Vultur_gryphus)_at_Colca_Canyon.jpg` },
  arequipaMisti: { imagen: arequipaMisti, autor: "andrew campbell", licencia: "CC BY 2.0", fuente: `${COMMONS}Misti_(37083759940).jpg` },
  selvaRio: { imagen: selvaRio, autor: "Verlic Redclaw", licencia: "CC BY 3.0", fuente: `${COMMONS}Pacaya_Samiria_Mara%C3%B1on_River_(66217327).jpeg` },
  selvaGuacamayos: { imagen: selvaGuacamayos, autor: "The Next Gen Scientist", licencia: "CC BY 2.0", fuente: `${COMMONS}Macaws_Clay_Lick_(22305407513).jpg` },
  selvaRana: { imagen: selvaRana, autor: "Kim Holzmann", licencia: "CC BY-SA 2.5", fuente: `${COMMONS}ManuPoisonFrog.jpg` },
  ancashLaguna69: {
    imagen: ancashLaguna69,
    autor: "Renata Maria Cristina",
    licencia: "CC BY-SA 4.0",
    fuente: `${COMMONS}Laguna_69,_no_desfiladeiro_Demanda_do_Parque_Nacional_Huascar%C3%A1n_11.jpg`,
  },
  ancashParon: { imagen: ancashParon, autor: "PsamatheM", licencia: "CC BY-SA 4.0", fuente: `${COMMONS}Laguna_Par%C3%B3n-15.jpg` },
  icaHuacachina: { imagen: icaHuacachina, autor: "Diego Delso", licencia: "CC BY-SA 4.0", fuente: `${COMMONS}Oasis_de_Huacachina,_Ica,_Per%C3%BA,_2015-07-29,_DD_18.JPG` },
  icaParacas: { imagen: icaParacas, autor: "DocSlyper", licencia: "CC BY-SA 2.0", fuente: `${COMMONS}Paracas_National_Reserve,_Ica.jpg` },
  icaNazca: { imagen: icaNazca, autor: "Diego Delso", licencia: "CC BY-SA 4.0", fuente: `${COMMONS}L%C3%ADneas_de_Nazca,_Nazca,_Per%C3%BA,_2015-07-29,_DD_58.JPG` },
  limaBarranco: { imagen: limaBarranco, autor: "Jaime Troncoso", licencia: "CC BY-SA 2.0", fuente: `${COMMONS}Barranco,_Lima,_Per%C3%BA._-_48529696967.jpg` },
  limaCeviche: { imagen: limaCeviche, autor: "Juan Carlos Fonseca Mata", licencia: "CC BY-SA 4.0", fuente: `${COMMONS}Ceviche_de_Per%C3%BA_CM001.jpg` },
  limaCostaVerde: { imagen: limaCostaVerde, autor: "Shinji", licencia: "CC BY 2.0", fuente: `${COMMONS}2013-02-18_Miraflores_District,_Lima,_Peru.jpg` },
  amazonasKuelap: { imagen: amazonasKuelap, autor: "Photograp travel", licencia: "CC BY-SA 4.0", fuente: `${COMMONS}Fortaleza_de_Kuelap.jpg` },
  amazonasGocta: { imagen: amazonasGocta, autor: "J0EL 20001", licencia: "CC BY-SA 4.0", fuente: `${COMMONS}Waterfall_Gocta.jpg` },
} satisfies Record<string, FotoPortada>;

export type ClaveFoto = keyof typeof FOTOS;
