name: Reporte de fallo WebAR
description: Informa un problema al escanear el mural, abrir la cámara o tomar una foto.
title: "[Bug]: "
labels: ["bug"]
body:
  - type: input
    id: device
    attributes:
      label: Dispositivo y navegador
      placeholder: "Ej.: iPhone 13 (iOS 18 Safari) o Samsung A54 (Chrome)"
    validations:
      required: true
  - type: input
    id: artwork
    attributes:
      label: Obra del mural involucrada
      placeholder: "Ej.: Target 16 - Catedral Basílica Menor de San Lorenzo"
  - type: textarea
    id: steps
    attributes:
      label: Pasos para reproducirlo
      description: Qué ocurrió y qué esperabas que pasara.
    validations:
      required: true
