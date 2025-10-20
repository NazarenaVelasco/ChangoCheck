// Chango Check - script.js
// Lista de compras con: agregar, marcar comprado, eliminar, persistencia en localStorage

const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

// Elementos
const screenWelcome = $('#screen-welcome');
const screenList    = $('#screen-list');
const btnStart      = $('#btn-start');
const navHome       = $('#nav-home');
const navList       = $('#nav-list');

const formAdd       = $('#form-add');
const inputName     = $('#input-name');
const inputQty      = $('#input-qty');
const listEl        = $('#items');
const btnClearBought= $('#btn-clear-bought');
const itemTpl       = $('#item-template');

// Estado
const STORAGE_KEY = 'changoCheckItems';
let items = loadItems();

// --- Navegación básica entre pantallas ---
function show(screen){
  [screenWelcome, screenList].forEach(s => s.classList.add('hidden'));
  screen.classList.remove('hidden');

  // actualizar botones de nav
  if(screen === screenWelcome){
    navHome.classList.add('active');
    navList.classList.remove('active');
  }else{
    navList.classList.add('active');
    navHome.classList.remove('active');
  }
}

// Inicio
btnStart?.addEventListener('click', () => show(screenList));
navHome.addEventListener('click', () => show(screenWelcome));
navList.addEventListener('click', () => show(screenList));

// Si ya hay datos, llevar directo a la lista
if(items.length > 0){
  show(screenList);
}else{
  show(screenWelcome);
}

// --- Persistencia ---
function loadItems(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){
    console.warn('No se pudo leer localStorage', e);
    return [];
  }
}
function saveItems(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// --- Render ---
function render(){
  listEl.innerHTML = '';
  if(items.length === 0){
    const empty = document.createElement('li');
    empty.className = 'item';
    empty.innerHTML = `<div class="content"><span class="name">Tu lista está vacía</span><span class="qty">Agregá el primer producto 👇</span></div>`;
    listEl.appendChild(empty);
    return;
  }
  items.forEach(item => {
    const li = itemTpl.content.firstElementChild.cloneNode(true);
    const toggle = li.querySelector('.toggle');
    const name = li.querySelector('.name');
    const qty = li.querySelector('.qty');
    const btnEdit = li.querySelector('.edit');
    const btnDelete = li.querySelector('.delete');

    li.dataset.id = item.id;
    toggle.checked = item.done;
    name.textContent = item.name;
    qty.textContent = item.qty ? `×${item.qty}` : '';

    if(item.done){
      li.classList.add('done');
      name.style.textDecoration = 'line-through';
      name.style.opacity = '0.7';
    }

    toggle.addEventListener('change', () => toggleItem(item.id, toggle.checked));
    btnDelete.addEventListener('click', () => deleteItem(item.id));
    btnEdit.addEventListener('click', () => editItem(item.id));

    listEl.appendChild(li);
  });
}
render();

// --- Acciones ---
formAdd.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = inputName.value.trim();
  const qty  = parseInt(inputQty.value, 10) || 1;
  if(!name) return;

  items.push({
    id: crypto.randomUUID(),
    name, qty,
    done:false,
    createdAt: Date.now()
  });
  saveItems();
  render();
  formAdd.reset();
  inputQty.value = 1;
  inputName.focus();
});

function toggleItem(id, done){
  const item = items.find(i => i.id === id);
  if(!item) return;
  item.done = !!done;
  saveItems();
  render();
}

function deleteItem(id){
  items = items.filter(i => i.id !== id);
  saveItems();
  render();
}

function editItem(id){
  const item = items.find(i => i.id === id);
  if(!item) return;
  const newName = prompt('Editar nombre del producto:', item.name);
  if(newName === null) return; // cancelado
  const trimmed = newName.trim();
  if(trimmed) item.name = trimmed;

  const newQtyStr = prompt('Editar cantidad (número entero):', String(item.qty ?? 1));
  if(newQtyStr !== null){
    const newQty = parseInt(newQtyStr, 10);
    if(!Number.isNaN(newQty) && newQty > 0) item.qty = newQty;
  }
  saveItems();
  render();
}

btnClearBought.addEventListener('click', () => {
  const hadDone = items.some(i => i.done);
  if(!hadDone){
    alert('No hay productos marcados como comprados.');
    return;
  }
  if(confirm('¿Eliminar todos los productos comprados?')){
    items = items.filter(i => !i.done);
    saveItems();
    render();
  }
});

// Mejora: cerrar el teclado en móvil después de agregar (best-effort)
inputName.addEventListener('keydown', (e) => {
  if(e.key === 'Enter'){
    inputName.blur();
  }
});
