package com.talentai.applicationservice.entity;

public enum StatutEntretien {
    PLANIFIE,      // Planifié, en attente de confirmation
    CONFIRME,      // Confirmé par le candidat
    REPORTE,       // Reporté
    ANNULE,        // Annulé
    TERMINE        // Terminé
}