document.addEventListener("DOMContentLoaded", function () {
    // Array para almacenar los valores numéricos
    let valuesArray = [];

    // Validación de sesión
    const validateIdPerson = () => {
        const idPerson = sessionStorage.getItem("idPerson") || null;
        if (!idPerson) {
            window.location.href = "/index.html";
        }
        return idPerson;
    }

    validateIdPerson();

    // Logout
    function logout(e) {
        e.preventDefault();
        sessionStorage.removeItem("idPerson");
        window.location.href = "/index.html";
    }

    const logoutBtn = document.getElementById("logout-btn");
    logoutBtn.addEventListener("click", logout);

    // Inicializar API
    const api = new API();

    // Referencias a elementos del DOM
    const valueInput = document.getElementById("value");
    const addValueBtn = document.getElementById("add-value");
    const listValuesTextarea = document.getElementById("list-values-numbers");
    const listValuesUl = document.getElementById("list-values");
    const deleteSelectedBtn = document.getElementById("delete-selected-btn");
    const clearAllBtn = document.getElementById("clear-all-btn");
    const calculateBtn = document.getElementById("calculate-btn");
    const responseEuclides = document.getElementById("response-euclides");
    const loaderEuclides = document.getElementById("loader-euclides");

    // Validar que solo se ingresen números en el input
    valueInput.addEventListener("input", function (e) {
        // Permitir solo números, comas y espacios, eliminar letras
        e.target.value = e.target.value.replace(/[^0-9,\s]/g, '');
    });

    // Función para actualizar el textarea con los valores separados por guion
    function updateTextarea() {
        if (valuesArray.length === 0) {
            listValuesTextarea.value = "";
        } else {
            listValuesTextarea.value = valuesArray.join(" - ");
        }
        updateButtonStates();
    }

    // Función para renderizar la lista de valores con checkboxes
    function renderList() {
        listValuesUl.innerHTML = "";
        
        if (valuesArray.length === 0) {
            listValuesUl.innerHTML = '<li class="text-gray-400 text-center !p-2">No hay valores agregados</li>';
            return;
        }

        valuesArray.forEach((value, index) => {
            const li = document.createElement("li");
            li.className = "flex items-center gap-2 !p-2 hover:bg-gray-600 rounded";
            li.innerHTML = `
                <input type="checkbox" name="list-values" id="value-${index}" value="${index}" class="hover:cursor-pointer">
                <label for="value-${index}" class="text-white flex-1 hover:cursor-pointer">${value}</label>
            `;
            listValuesUl.appendChild(li);
        });
    }

    // Función para actualizar el estado de los botones
    function updateButtonStates() {
        const hasValues = valuesArray.length > 0;
        const hasMinValues = valuesArray.length >= 2;
        
        deleteSelectedBtn.disabled = !hasValues;
        clearAllBtn.disabled = !hasValues;
        calculateBtn.disabled = !hasMinValues;
    }

    // Agregar valores al array
    addValueBtn.addEventListener("click", function () {
        const inputValue = valueInput.value.trim();

        if (!inputValue) {
            Swal.fire({
                icon: 'warning',
                title: 'Campo vacío',
                text: 'Por favor ingresa al menos un valor numérico',
                confirmButtonColor: '#3b82f6'
            });
            return;
        }

        // Separar valores por coma
        const newValues = inputValue.split(',')
            .map(v => v.trim())
            .filter(v => v !== '')
            .map(v => parseInt(v))
            .filter(v => !isNaN(v) && v > 0); // Solo enteros positivos

        if (newValues.length === 0) {
            Swal.fire({
                icon: 'error',
                title: 'Valores inválidos',
                text: 'Debes ingresar números enteros positivos',
                confirmButtonColor: '#3b82f6'
            });
            return;
        }

        // Filtrar valores duplicados (no agregar los que ya existen)
        const uniqueNewValues = newValues.filter(v => !valuesArray.includes(v));

        if (uniqueNewValues.length === 0) {
            // Todos los valores ya existen, no hacer nada
            valueInput.value = "";
            return;
        }

        // Agregar solo valores únicos al array
        valuesArray.push(...uniqueNewValues);
        
        // Actualizar interfaz
        updateTextarea();
        renderList();
        
        // Limpiar input
        valueInput.value = "";
    });

    // Permitir agregar con Enter
    valueInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            addValueBtn.click();
        }
    });

    // Eliminar valores seleccionados
    deleteSelectedBtn.addEventListener("click", function () {
        const checkboxes = document.querySelectorAll('input[name="list-values"]:checked');
        
        if (checkboxes.length === 0) {
            Swal.fire({
                icon: 'info',
                title: 'Sin selección',
                text: 'Selecciona al menos un valor para eliminar',
                confirmButtonColor: '#3b82f6'
            });
            return;
        }

        // Obtener índices a eliminar (ordenar de mayor a menor para no afectar los índices)
        const indicesToDelete = Array.from(checkboxes)
            .map(cb => parseInt(cb.value))
            .sort((a, b) => b - a);

        // Eliminar del array
        indicesToDelete.forEach(index => {
            valuesArray.splice(index, 1);
        });

        // Actualizar interfaz
        updateTextarea();
        renderList();
    });

    // Vaciar lista completa
    clearAllBtn.addEventListener("click", function () {
        if (valuesArray.length === 0) return;
            valuesArray = [];
            updateTextarea();
            renderList();
    });

    // Calcular MCD
    calculateBtn.addEventListener("click", async function () {
        if (valuesArray.length < 2) {
            Swal.fire({
                icon: 'warning',
                title: 'Valores insuficientes',
                text: 'Se necesitan al menos 2 valores para calcular el MCD',
                confirmButtonColor: '#3b82f6'
            });
            return;
        }

        const idPerson = validateIdPerson();
        
        const requestData = {
            listValuesNumbers: valuesArray,
            idPerson: idPerson
        };

        // Mostrar loader
        loaderEuclides.classList.remove("hidden");
        responseEuclides.innerHTML = '<p class="text-gray-400">Calculando MCD...</p>';
        calculateBtn.disabled = true;
        try {
            const response = await api.postEuclides(requestData);
            
            // Ocultar loader
            loaderEuclides.classList.add("hidden");
            calculateBtn.disabled = false;

            renderEuclides(response);

        } catch (error) {
            console.error("Error al calcular MCD:", error);
            loaderEuclides.classList.add("hidden");
            calculateBtn.disabled = false;
        }
    });

    function insertSectionEuclides(section){
        responseEuclides.appendChild(section);
    }

    // Función para generar un color RGB aleatorio
    function generateRandomColor() {
        const r = Math.floor(Math.random() * 200) + 55; // 55-255 para evitar colores muy oscuros
        const g = Math.floor(Math.random() * 200) + 55;
        const b = Math.floor(Math.random() * 200) + 55;
        return `rgb(${r}, ${g}, ${b})`;
    }

    // Función para generar un mapa de colores basado en valores únicos
    function generateColorMap(values) {
        const colorMap = new Map();
        const uniqueValues = new Set(values.filter(v => v !== null));
        
        for (let value of uniqueValues) {
            colorMap.set(value, generateRandomColor());
        }
        
        return colorMap;
    }

    function createSectionEuclides(iteracion, listDividend, listRemainder, listQuotient){
        const section = document.createElement("div");
        section.classList.add("section-euclides", "mb-6","shadow-md")
        const header = document.createElement("h3");
        header.className = "text-xl font-bold mb-2 text-white";
        header.textContent = `Iteracion ${iteracion}`;

        section.appendChild(header);

        // Generar mapa de colores basado en los valores que conectan resto y dividendo
        // Cada valor único obtiene un color
        const allValues = [...listDividend, ...listRemainder.filter(v => v !== null)];
        const colorMap = generateColorMap(allValues);

        // Crear contenedor con scroll horizontal para la tabla
        const tableContainer = document.createElement("div");
        tableContainer.className = "overflow-x-auto";

        const table = document.createElement("table");
        table.className = "w-full table-auto border-collapse";
        const tbody = document.createElement("tbody");
        const th_quotient = document.createElement("th");
        th_quotient.className = "border px-4 py-2 text-white";
        th_quotient.textContent = "Cociente";

        const th_dividend = document.createElement("th");
        th_dividend.className = "border px-4 py-2 text-white";
        th_dividend.textContent = "Dividendo/Divisor";

        const th_remainder = document.createElement("th");
        th_remainder.className = "border px-4 py-2 text-white";
        th_remainder.textContent = "Residuo";

        const row_quotient = document.createElement("tr");
        const row_dividend = document.createElement("tr");
        const row_remainder = document.createElement("tr");

        row_quotient.appendChild(th_quotient);
        row_dividend.appendChild(th_dividend);
        row_remainder.appendChild(th_remainder);

        // Crear celdas de cociente (sin color)
        for(let i = 0; i < listQuotient.length; i++){
            const value = listQuotient[i];
            const td = document.createElement("td");
            td.className = "border px-4 py-2 text-white";
            td.textContent = value === null ? "" : value;
            row_quotient.appendChild(td);
        }

        // Crear celdas de dividendo con color
        // Excluir los primeros dos valores (índices 0 y 1)
        for(let i = 0; i < listDividend.length; i++){
            const value = listDividend[i];
            const td = document.createElement("td");
            td.className = "border px-4 py-2 text-white";
            td.textContent = value;
            
            // Aplicar color solo si no es uno de los dos primeros valores
            if (i >= 2 && colorMap.has(value)) {
                td.style.backgroundColor = colorMap.get(value);
            }
            
            row_dividend.appendChild(td);
        }

        // Crear celdas de resto con color
        // Excluir el valor 0
        for(let i = 0; i < listRemainder.length; i++){
            const value = listRemainder[i];
            const td = document.createElement("td");
            td.className = "border px-4 py-2 text-white";
            td.textContent = value === null ? "" : value;
            
            // Aplicar color si el valor no es nulo y no es 0
            if (value !== null && value !== 0 && colorMap.has(value)) {
                td.style.backgroundColor = colorMap.get(value);
            }
            
            row_remainder.appendChild(td);
        }

        tbody.appendChild(row_quotient);
        tbody.appendChild(row_dividend);
        tbody.appendChild(row_remainder);
        table.appendChild(tbody);
        
        // Agregar tabla al contenedor con scroll
        tableContainer.appendChild(table);
        section.appendChild(tableContainer);
        
        return section;
    }

    function renderEuclides(data){
        const { mcd, listEuclides } = data;
        responseEuclides.innerHTML = `<h2 class="text-2xl font-bold !mb-4 text-white">El MCD es: ${mcd}</h2>`;
        for(let i=0; i<listEuclides.length; i++){
            const { listDividend, listRemainder, listQuotient } = listEuclides[i];
            const section = createSectionEuclides(i+1, listDividend, listRemainder, listQuotient);
            insertSectionEuclides(section);
        }
    }

    // Inicializar estados
    updateButtonStates();
});
