package com.talentai.applicationservice.entity;

import java.util.Set;

public enum StatutCandidature {

    EN_ATTENTE {
        @Override
        public Set<StatutCandidature> transitionsAutorisees() {
            return Set.of(ENTRETIEN, REFUSE);
        }
    },
    ENTRETIEN {
        @Override
        public Set<StatutCandidature> transitionsAutorisees() {
            return Set.of(ACCEPTE, REFUSE);
        }
    },
    ACCEPTE {
        @Override
        public Set<StatutCandidature> transitionsAutorisees() {
            return Set.of(); // etat final
        }
    },
    REFUSE {
        @Override
        public Set<StatutCandidature> transitionsAutorisees() {
            return Set.of(); // etat final
        }
    };

    public abstract Set<StatutCandidature> transitionsAutorisees();

    public boolean peutTransitionnerVers(StatutCandidature cible) {
        return this.transitionsAutorisees().contains(cible);
    }

    public boolean estFinal() {
        return this == ACCEPTE || this == REFUSE;
    }
}
