function addBodyId(){

	const parts = document.location.href.split("/");	
	const pageid = parts[parts.length-1].split(".")[0];
	const count = pageid.split("-")[0];
	const name = pageid.split("-")[1] ? `${pageid.split("-")[1]}-` : '';
	const id = `${name}${count}`;
	
	document.body.id=id;
}

function unstyleImgs(){

	const imgs = document.querySelectorAll("img");

	imgs.forEach((img) => {
		
		img.style="";

	});
}


function prettyDoc(){
	
	addBodyId();
	unstyleImgs();
}


document.addEventListener("DOMContentLoaded", prettyDoc);
