const conteneur_principale = document.querySelector(".conteneurPrincipale");
const input_tache = document.querySelector("#tache");
const btn_ajouter = document.querySelector(".btn-ajouter");
const btn_afficher_tout = document.querySelector(".btn-afficher-tout");
const btn_asquer_les_terminees = document.querySelector(".btn-masquer-les-terminees");
const form = document.querySelector("form");
const nb_tous_t = document.querySelector(".nb-tous-t");
const nb_tache_t = document.querySelector(".nb-tache-t");

let tableau_taches = JSON.parse(localStorage.getItem("taches")) || [];
const p_erreur_vide = document.createElement("p");
p_erreur_vide.setAttribute("class", "p_erreur_vide");

// Variables pour gérer le bouton "Valider" actif
let btn_valider_actif = null;
let div_en_cours_modif = null;

input_tache.focus()
function sauvegarderLocalStorage() {
    localStorage.setItem("taches", JSON.stringify(tableau_taches));
}

function mettreAJourCompteurs() {
    let nombre_total = tableau_taches.length;
    let nombre_terminees = tableau_taches.filter((t)=> t.est_validee === true).length;

    nb_tous_t.textContent = nombre_total;
    nb_tache_t.textContent = nombre_terminees;
    sauvegarderLocalStorage(); // Sauvegarde à chaque mise à jour
}
mettreAJourCompteurs();

// Fonction pour afficher les tâches
function afficherTaches(filtrerNonValide = true) {
    conteneur_principale.innerHTML = "";

    let tachesAAfficher = tableau_taches;
    if(filtrerNonValide) {
        tachesAAfficher = tableau_taches.filter(tache => tache.est_validee === false);
    }

    tachesAAfficher.forEach(tache => {
        const div_tache_creer = document.createElement("div");
        div_tache_creer.setAttribute("class", "div-tache-creer");
        div_tache_creer.setAttribute("data-id", tache.id);

        const icone_terminee = document.createElement("i");
        if(tache.est_validee) {
            div_tache_creer.classList.add("tache-faite");
            icone_terminee.className = "bx bx-check-circle icone-terminee"; 
        } else {
            div_tache_creer.classList.remove("tache-faite");
        }

        const div_ch_span_creer = document.createElement("div");
        div_ch_span_creer.setAttribute("class", "div_ch_span_creer");

        const div_btn_creer = document.createElement("div");
        div_btn_creer.setAttribute("class", "div_btn_creer");

        // Checkbox pour valider la tâche
        const input_checkbox_creer = document.createElement("input");
        input_checkbox_creer.setAttribute("type", "checkbox");
        input_checkbox_creer.setAttribute("class", "input-crer");
        input_checkbox_creer.checked = tache.est_validee;

        input_checkbox_creer.addEventListener("change", (e) => {
            const id = Number(e.target.closest(".div-tache-creer").getAttribute("data-id"));
            const t = tableau_taches.find(t => t.id === id);
            t.est_validee = e.target.checked;
            mettreAJourCompteurs();
            afficherTaches(filtrerNonValide);
        });

        const span_tache_creer = document.createElement("span");
        span_tache_creer.setAttribute("class", "span_tache_creer");
        span_tache_creer.textContent = tache.tache;

        // Bouton pour supprimer
        const btn_sup_tache_creer = document.createElement("button");
        btn_sup_tache_creer.setAttribute("class", "btn-sup-modif btn-sup-tache");
        btn_sup_tache_creer.innerHTML = "<i class='bx bx-trash'></i>";
        btn_sup_tache_creer.addEventListener("click", () => {
            tableau_taches = tableau_taches.filter(tt => tt.id !== tache.id);
            mettreAJourCompteurs();
            afficherTaches(filtrerNonValide);
        });

        // Bouton pour modifier
        const btn_modifier_tache_creer = document.createElement("button");
        btn_modifier_tache_creer.setAttribute("class", "btn-sup-modif btn-modifier-tache");
        btn_modifier_tache_creer.innerHTML = "<i class='bx bx-edit'></i>";
        btn_modifier_tache_creer.addEventListener("click", (e) => {
            e.preventDefault();

            // Supprimer le bouton valider précédent si existant
            if (btn_valider_actif) {
                btn_valider_actif.remove();
                if (div_en_cours_modif) {
                    div_en_cours_modif.querySelector(".btn-modifier-tache").disabled = false;
                }
            }

            div_en_cours_modif = div_tache_creer;
            btn_modifier_tache_creer.disabled = true;
            input_tache.value = tache.tache;

            const btn_valider_modification = document.createElement("button");
            btn_valider_modification.setAttribute("class", "btn-valider-modif");
            btn_valider_modification.textContent = "Valider";
            form.appendChild(btn_valider_modification);

            btn_valider_actif = btn_valider_modification;
            btn_ajouter.remove();

            btn_valider_modification.addEventListener("click", (e) => {
                e.preventDefault();
                tache.tache = input_tache.value;
                input_tache.value = "";
                input_tache.focus();

                btn_valider_modification.remove();
                btn_valider_actif = null;
                btn_modifier_tache_creer.disabled = false;
                div_en_cours_modif = null;
                form.appendChild(btn_ajouter);

                mettreAJourCompteurs();
                afficherTaches(filtrerNonValide);
            });
        });

        div_ch_span_creer.appendChild(input_checkbox_creer);
        div_ch_span_creer.appendChild(icone_terminee);
        div_ch_span_creer.appendChild(span_tache_creer);
        div_btn_creer.appendChild(btn_modifier_tache_creer);
        div_btn_creer.appendChild(btn_sup_tache_creer);

        div_tache_creer.appendChild(div_ch_span_creer);
        div_tache_creer.appendChild(div_btn_creer);

        conteneur_principale.appendChild(div_tache_creer);
    });
}

// Gestion de l'erreur pour champ vide
input_tache.addEventListener("input", () => {
    if(input_tache.value.trim().length != 0) {
        p_erreur_vide.remove();
    } else {
        p_erreur_vide.textContent = "Le champ tâche est obligatoire !";
        btn_ajouter.after(p_erreur_vide);
    }
});

// Ajouter une tâche
btn_ajouter.addEventListener("click", (e) => {
    e.preventDefault();
    if(input_tache.value.trim() === "") {
        p_erreur_vide.textContent = "Le champ tâche est obligatoire !";
        btn_ajouter.after(p_erreur_vide);
        return;
    }

    const tache = {id: Date.now(), tache: input_tache.value.trim(), est_validee: false};
    tableau_taches.push(tache);
    mettreAJourCompteurs();
    input_tache.value = "";
    input_tache.focus();
    p_erreur_vide.remove();
    afficherTaches();
});


// Boutons pour filtrer
btn_afficher_tout.addEventListener("click", (e) => {
    e.preventDefault();
    afficherTaches(false);
});

btn_asquer_les_terminees.addEventListener("click", (e) => {
    e.preventDefault();
    afficherTaches(true);
});

// Charger les tâches depuis localStorage au démarrage
afficherTaches();
