const urlApi = "https://pokeapi.co/api/v2/pokemon";
const limite = 24; 
let inicio = 0;

let ultimasBusquedas = JSON.parse(localStorage.getItem("ultimasBusquedas")) || [];
let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

async function obtenerPokemones(inicio, limite) {
    mostrarCargando("Lista cargando...");
    try {
        const respuesta = await fetch(`${urlApi}?offset=${inicio}&limit=${limite}`);
        if (!respuesta.ok) throw new Error("Error al traer pokémones");
        const datos = await respuesta.json();
        mostrarLista(datos.results);
        mostrarPaginacion(datos.count);
    } catch (error) { 
        mostrarError(error.message);
    }
}

function mostrarLista(pokemones) {
    const lista = document.getElementById("pokemon-list");
    lista.innerHTML = "";  // Esto limpiará lista

    pokemones.forEach((pokemon, i) => {
        const id = inicio + i + 1;
        const tarjeta = document.createElement("div");
        tarjeta.className = "pokemon-item";
        tarjeta.innerHTML = `
            <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png" alt="${pokemon.name}">
            <h2>#${id} ${pokemon.name}</h2>
        `;
        tarjeta.onclick = () => buscarPokemon(pokemon.name);
        lista.appendChild(tarjeta);
    });
}

function mostrarPaginacion(total) {
    const paginacion = document.getElementById("pagination");
    paginacion.innerHTML = "";
    const totalPaginas = Math.ceil(total / limite);
    const paginaActual = inicio / limite + 1;

    if (paginaActual > 1) {
        paginacion.appendChild(crearBotonPagina("Anterior", inicio - limite));
    }

    const maxPaginas = 3;
    const desde = paginaActual;
    const hasta = Math.min(paginaActual + maxPaginas - 1, totalPaginas);

    for (let i = desde; i <= hasta; i++) {
        const btn = crearBotonPagina(i, (i - 1) * limite);
        if (i === paginaActual) btn.style.backgroundColor = "#FFCC01";
        paginacion.appendChild(btn);
    }

    if (paginaActual < totalPaginas) {
        paginacion.appendChild(crearBotonPagina("Siguiente", inicio + limite));
    }
}

function crearBotonPagina(texto, nuevoInicio){
    const btn = document.createElement("button");
    btn.textContent = texto;
    btn.onclick = () => {
        inicio = nuevoInicio;
        obtenerPokemones(inicio, limite);
    }
    return btn;
}

async function buscarPokemon(nombre) {
    if(!nombre) return;
    const clave = `pokemon-${nombre.toLowerCase()}`;
    const guardado = JSON.parse(localStorage.getItem(clave));
    if(guardado && Date.now() - guardado.savedAt < 24*60*60*1000){
        mostrarFicha(guardado.data);
        agregarUltimaBusqueda(guardado.data.name);
        return;
    }

    mostrarCargando("Buscando...");
    try {
        const respuesta = await fetch(`${urlApi}/${nombre.toLowerCase()}`);
        if(!respuesta.ok) throw new Error("Pokémon no encontrado");
        const datos = await respuesta.json();
        localStorage.setItem(clave, JSON.stringify({data: datos, savedAt: Date.now()}));
        mostrarFicha(datos);
        agregarUltimaBusqueda(datos.name);
    } catch (error) {
        mostrarError(error.message);
    }
}

function mostrarFicha(pokemon) {
    const lista = document.getElementById("pokemon-list");
    lista.innerHTML = "";
    const tarjeta = document.createElement("div");
    tarjeta.className = "pokemon-item";

    const tipos = pokemon.types.map(t => t.type.name).join(", ");
    const habilidades = pokemon.abilities.map(a => a.ability.name).join(", ");

    const enFavoritos = favoritos.includes(pokemon.name);

    tarjeta.innerHTML = `
        <img src="${pokemon.sprites.other["official-artwork"].front_default}" alt="${pokemon.name}">
        <h2>#${pokemon.id} ${pokemon.name}</h2>
        <p><strong>Tipos:</strong> ${tipos}</p>
        <p><strong>Altura:</strong> ${pokemon.height/10} m</p>
        <p><strong>Peso:</strong> ${pokemon.weight/10} kg</p>
        <p><strong>Habilidades:</strong> ${habilidades}</p>
        <button id="favBtn">${enFavoritos ? "❌ Quitar de favoritos" : "❤️ Agregar a favoritos"}</button>
    `;
    lista.appendChild(tarjeta);

    document.getElementById("favBtn").onclick = () => {
        if (favoritos.includes(pokemon.name)) {
            quitarFavorito(pokemon.name);
            document.getElementById("favBtn").textContent = "❤️ Agregar a favoritos";
        } else {
            agregarFavorito(pokemon.name);
            document.getElementById("favBtn").textContent = "❌ Quitar de favoritos";
        }
    };
}

function agregarFavorito(nombre){
    if(!favoritos.includes(nombre)){
        favoritos.unshift(nombre);
        if(favoritos.length > 50) favoritos.pop();
        localStorage.setItem("favoritos", JSON.stringify(favoritos));
        mostrarFavoritos();
    }
}

function quitarFavorito(nombre){
    favoritos = favoritos.filter(n => n !== nombre);
    localStorage.setItem("favoritos", JSON.stringify(favoritos));
    mostrarFavoritos();
}

function agregarUltimaBusqueda(nombre){
    ultimasBusquedas = ultimasBusquedas.filter(n => n !== nombre);
    ultimasBusquedas.unshift(nombre);
    if(ultimasBusquedas.length > 10) ultimasBusquedas.pop();
    localStorage.setItem("ultimasBusquedas", JSON.stringify(ultimasBusquedas));
    mostrarUltimasBusquedas();
}

function mostrarUltimasBusquedas(){
    const ul = document.querySelector("#ultimas-busquedas ul");
    ul.innerHTML = "";
    ultimasBusquedas.forEach(nombre => {
        const li = document.createElement("li");
        li.textContent = nombre;
        li.onclick = () => buscarPokemon(nombre);
        ul.appendChild(li);
    });
}

function mostrarFavoritos(){
    const ul = document.querySelector("#favoritos ul");
    ul.innerHTML = "";
    favoritos.forEach(nombre => {
        const li = document.createElement("li");
        li.textContent = nombre;
        li.onclick = () => buscarPokemon(nombre);
        ul.appendChild(li);
    });
}

function mostrarCargando(msg){
    const lista = document.getElementById("pokemon-list");
    lista.innerHTML = `<p style="color:#FFCC01;">${msg}</p>`;
}

function mostrarError(msg){
    const lista = document.getElementById("pokemon-list");
    lista.innerHTML = `<p style="color:red;">${msg}</p>`;
}

function mostrarEstado(msg){
    const lista = document.getElementById("pokemon-list");
    const estado = document.createElement("p");
    estado.style.color="#00FF00";
    estado.textContent = msg;
    lista.prepend(estado);
}

document.getElementById("btnBuscar").addEventListener("click", ()=>{
    const nombre = document.getElementById("buscador").value.trim();
    buscarPokemon(nombre);
});

document.getElementById("buscador").addEventListener("keypress", e => {
    if(e.key === "Enter"){
        const nombre = document.getElementById("buscador").value.trim();
        buscarPokemon(nombre);
    }
});

mostrarUltimasBusquedas();
mostrarFavoritos();
obtenerPokemones(inicio, limite);
