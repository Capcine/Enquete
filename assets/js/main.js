// fenêtres ouvertes uniquement depuis les icônes du bureau / le sommaire :
// pas de numéro, et en dehors de la navigation précédent / suivant
const extras = ["bibliographie", "webographie", "annexes"];

// met une fenêtre au premier plan (au-dessus de toutes les autres)
var topWindow = null;   // la fenêtre actuellement au premier plan

function bringToFront(win){

	// déjà tout en haut : rien à faire
	if(win === topWindow && win.style.zIndex) return;

	win.style.zIndex = index;
	index ++;
	topWindow = win;

}

function openWindow(target){
	target.classList.add("target");
	bringToFront(target);
	window.location.hash = target.id;
}

// un clic n'importe où dans une fenêtre ouverte la place au premier plan
function setFocus(){

	document.addEventListener("pointerdown", (e) => {

		const win = e.target.closest(".fenetre.target");

		if(win) bringToFront(win);

	}, true);

}

// ----------------------------------------------------------
// ANNEXES : dossier des PDF + nom de fichier de chaque annexe.
// Le numéro correspond à "Annexe 1", "Annexe 2"... dans le texte.
// Les PDF doivent se trouver dans ce dossier (relatif à /memoire/).
// ----------------------------------------------------------
const ANNEXES_DIR = "../assets/annexes/";

const ANNEXES = {
	1: "Annexe1_Questionnaire_SouvenirsContenuNumérique.pdf",
	2: "Annexe2_InterviewINA.pdf",
	3: "Annexe3_InterviewBnF.pdf",
	4: "Annexe4_InterviewBibliothécaire_ Villefontaine.pdf"
};

// dans la fenêtre Annexes, chaque ligne "Annexe N" devient un lien qui
// télécharge le PDF correspondant (même sans lien dans le .odt)
function setDownloads(){

	const win = document.getElementById("annexes");

	if(!win) return;

	win.querySelectorAll(".content p, .content li").forEach((line) => {

		// ligne qui en contient d'autres (ex: <li><p>) : on traite la plus interne
		if(line.querySelector("p, li")) return;

		const match = line.textContent.match(/annexe\s*(\d+)/i);
		const file = match ? ANNEXES[Number(match[1])] : null;

		if(!file) return;

		let link = line.querySelector("a");

		// pas de lien (ou lien cassé du .odt) : on en crée un autour du texte
		if(!link){

			link = document.createElement("A");

			while(line.firstChild) link.appendChild(line.firstChild);

			line.appendChild(link);

		}

		link.href = ANNEXES_DIR + encodeURIComponent(file);
		link.setAttribute("download", file);
		link.removeAttribute("target");

	});

}

function closeWindow(target){
	target.classList.remove("target");
	window.location.hash = '';
}


function setLinks(){

	const links = document.querySelectorAll("#fenetre-sommaire a, .link a");

	links.forEach((link) => {

		const idOnly = link.getAttribute("href").split("#")[1];
		
		link.href = "#" + idOnly;

		link.addEventListener("click", () => {
			
			var target = document.getElementById(idOnly);

			// pas de fenêtre correspondante (ex: Bibliographie / Annexes pas encore créées)
			if(!target) return;

			if(!target.classList.contains("fenetre")){

				target = target.closest(".fenetre");

			}

			closeOthers(target);   // ferme les autres fenêtres uniquement sur téléphone
			openWindow(target);

		});

	});

}

function setClose(){

	const closes = document.querySelectorAll(".close");

	closes.forEach((close) => {

		close.addEventListener("click", () => {

			const target = close.closest(".target");
			
			closeWindow(target);

		});

	});


}

function createButtons(){
	
	const buttons = document.createElement("DIV");
	const imgsUrl = {

//		minimize: "../assets/img/Minimize.png",
//		maximaze: "../assets/img/Maximize.png",
		close: "../assets/img/Close.png"

	};

	for(id in imgsUrl){
			
		var btn = document.createElement("DIV");

		btn.classList.add(id);

		buttons.appendChild(btn);

	};

	buttons.classList.add("boutons");

	return buttons;
}

// icônes de barre de titre particulières (clé = id de la fenêtre)
const windowIcons = {
	annexes: "../assets/img/IconAnnexe.png"
};

function createNavBar(section){

	const titleBar = document.createElement("DIV");
	const icon = document.createElement("IMG");
	let title = section.querySelector("h2") ? section.querySelector("h2") : section.querySelector("h1");
	let newTitle = null;


	const buttons = createButtons();

	titleBar.classList.add('titleBar');
	icon.classList.add('icon');

	// icône de la barre de titre : IconTexte.svg par défaut, sinon celle prévue pour la fenêtre
	icon.src = windowIcons[section.id] || "../assets/img/IconTexte.svg";

	titleBar.appendChild(icon);

	if(title.tagName == "H1"){

		newTitle = document.createElement("H2");

		newTitle.innerHTML = title.innerHTML;
		titleBar.appendChild(newTitle);

	}else{

		titleBar.appendChild(title);
		section.prepend(title.cloneNode(true));

	}

	titleBar.appendChild(buttons);

	return titleBar;

}

function setTarget(){

	var target = document.querySelector(":target");

	if(target){

		if(!target.classList.contains("fenetre")){

			target = target.closest(".fenetre");

		}

		target.classList.add("target");
		bringToFront(target);

	}
}

function setIcons(){
	
	const menu = {

		title: "../assets/img/IconTexte.svg",
		toc: "../assets/img/IconTexte.svg",
		bibliographie: "../assets/img/IconTexte.svg",
		webographie: "../assets/img/IconTexte.svg",
		annexes: "../assets/img/IconAnnexe.png"

	}

	for(key in menu){
		
		const img = document.createElement("IMG");
		const element = document.querySelector(`#${key}-link a`);
		const p = document.createElement("p");

		if(element){

			p.innerHTML = element.innerHTML;

			element.innerHTML = "";

			img.src = menu[key];

			element.prepend(p);
			element.prepend(img);

		}


	}

}

function setTime(){

	const maintenant = new Date();
	const heure = document.getElementById("heure");

	if(heure){

		heure.textContent = maintenant.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

	}
}


function setClock(){

	const heure = document.createElement("DIV");
	const footer = document.querySelector("footer");

	heure.id="heure";

	footer.appendChild(heure);

	setTime();
	setInterval(setTime, 1000); 

}



function renumber(){
	// fonction créer par IA pour permettre d'enlever le premier numéro (ex: 1.1.1 devient 1.1)

	const spans = document.querySelectorAll(".header-section-number, .toc-section-number");

	spans.forEach((span) => {

		// Bibliographie, Annexes (et leurs sous-parties) : pas de numéro du tout
		if(isInExtras(span)){

			span.remove();
			return;

		}

		const parts = span.textContent.trim().split(".");
		span.textContent = parts.slice(1).join(".");

	});
}

function isInExtras(span){

	// dans le corps du texte : le titre est dans la section #bibliographie ou #annexes
	if(span.closest(extras.map((id) => "#" + id).join(","))) return true;

	// dans le sommaire : on remonte les <li> et on regarde le lien de chacun
	let li = span.closest("li");

	while(li){

		const a = li.querySelector(":scope > a");

		if(a && extras.some((id) => a.getAttribute("href").endsWith("#" + id))) return true;

		li = li.parentElement ? li.parentElement.closest("li") : null;

	}

	return false;
}

function setFootnotes(){
	// fonction créer par IA pour permettre de déplacer les notes de bas de page à la fin de chaque section

	const notes = {};

	document.querySelectorAll("#footnotes li").forEach((li) => {
		notes[li.id] = li;
	});

	const lists = new Map();

	document.querySelectorAll("a.footnote-ref").forEach((ref) => {

		const section = ref.closest(".level2");
		const note = notes[ref.getAttribute("href").slice(1)];

		if(!section || !note) return;

		let ol = lists.get(section);

		if(!ol){

			const block = document.createElement("DIV");
			const title = document.createElement("DIV");

			ol = document.createElement("OL");

			block.classList.add("notes");
			title.classList.add("notes-title");
			title.textContent = "Notes";

			block.appendChild(title);
			block.appendChild(ol);
			section.appendChild(block);

			lists.set(section, ol);
		}

		// garde le numéro d'origine (1, 2, 3… sur tout le mémoire)
		const number = note.id.replace("fn", "");
		const back = note.querySelector(".footnote-back");
		const link = document.createElement("A");

		link.href = back ? back.getAttribute("href") : "#fnref" + number;
		link.textContent = number;
		link.classList.add("note-number");

		if(back) back.remove();

		note.prepend(link);
		ol.appendChild(note);

	});

	const original = document.getElementById("footnotes");

	if(original) original.remove();
}

function setFavicon(){
	// fonction créer par IA pour permettre de changer le favicon du site

	// supprime un éventuel favicon déjà présent
	document.querySelectorAll("link[rel~='icon']").forEach((l) => l.remove());

	const link = document.createElement("LINK");

	link.rel = "icon";
	link.type = "image/svg+xml";   // "image/svg+xml" pour un .svg, "image/x-icon" pour un .ico
	link.href = "../assets/img/Favicon.svg";

	document.head.appendChild(link);
}

function setStartMenu(){
	// fonction créer par IA pour permettre de créer un menu démarrer

	const footer = document.querySelector("footer");
	const button = document.getElementById("bottom-title");

	if(!footer || !button) return;

	const menu = document.createElement("DIV");
	const img = document.createElement("IMG");

	menu.id = "start-menu";

	img.src = "../assets/img/MenuDemarrer.png";   // <- ton image
	img.alt = "";
	img.draggable = false;

	menu.appendChild(img);
	footer.appendChild(menu);

	button.addEventListener("click", (e) => {

		e.stopPropagation();
		menu.classList.toggle("open");

	});

	// un clic ailleurs referme le menu
	document.addEventListener("click", (e) => {

		if(!menu.contains(e.target)){
			menu.classList.remove("open");
		}

	});

}

function closeOthers(current){
	// Fonction généré par IA pour fermer toutes les fenêtres sauf celle passée en paramètre

	// uniquement en version téléphone (même seuil que responsive.css)
	if(!window.matchMedia("(max-width: 900px)").matches) return;

	const windows = document.querySelectorAll(".fenetre.target");

	windows.forEach((w) => {

		if(w === current) return;
		// if(w.id === "fenetre-titre" || w.id === "fenetre-sommaire") return;

		w.classList.remove("target");

	});
}

function goNext(){

	const chapitre = this.closest(".chapitre");
	const next = chapitre.nextElementSibling ? chapitre.nextElementSibling : chapitre.parentElement.querySelector(".chapitre");

	closeWindow(chapitre);
	openWindow(next);

}

function goPrev(){

	const chapitre = this.closest(".chapitre");
	const allChaps = chapitre.parentElement.querySelectorAll(".chapitre");
	const next = chapitre.previousElementSibling && chapitre.previousElementSibling.classList.contains("chapitre") ? chapitre.previousElementSibling : allChaps[allChaps.length - 1];

	closeWindow(chapitre);
	openWindow(next);

}

function createNavButtons(section, chain){
	
	const next = document.createElement("DIV");
	const prev = document.createElement("DIV");
	const nav = document.createElement("DIV");

	// première et dernière section (introduction / conclusion) : pas de précédent / pas de suivant
	const isFirst = section === chain[0];
	const isLast = section === chain[chain.length - 1];
		
	next.classList.add("next");
	prev.classList.add("prev");
	nav.classList.add("navigation");

	next.innerHTML = "next";
	prev.innerHTML = "prev";

	if(isLast){

		next.classList.add("disabled");

	}else{

		next.addEventListener("click", goNext);

	}

	if(isFirst){

		prev.classList.add("disabled");

	}else{

		prev.addEventListener("click", goPrev);

	}

	nav.appendChild(prev);
	nav.appendChild(next);

	return nav;

}

function setOverlayWindows(){
	
	const sections = document.querySelectorAll(".level2, #fenetre-titre, #fenetre-sommaire");

	// sections qui s'enchaînent avec précédent / suivant (sans Bibliographie ni Annexes)
	// calculé avant la boucle, car la boucle vide les id des sections
	const chain = [...document.querySelectorAll(".level2")].filter((s) => !extras.includes(s.id));

	sections.forEach((section) => {

		const chapitre = document.createElement("DIV");
		const navBar = createNavBar(section);

		chapitre.classList.add("chapitre");
		chapitre.classList.add("fenetre");

		chapitre.id = section.id;
		section.id = "";

		section.classList.add("content");

		section.parentElement.insertBefore(chapitre, section);

		if(section.classList.contains("level2") && chain.includes(section)){

			const nav = createNavButtons(section, chain);

			section.appendChild(nav);

		}

		chapitre.appendChild(navBar);
		chapitre.appendChild(section);


	});

}



function windows(){

	setFavicon();
	renumber();
	setFootnotes();
	setOverlayWindows();
	setIcons();
	setTarget();
	setClose();
	setLinks();
	setFocus();
	setDownloads();
	setClock();
	setStartMenu();
}

var index = 1;

document.addEventListener("DOMContentLoaded", windows);