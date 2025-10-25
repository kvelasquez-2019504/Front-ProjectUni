document.addEventListener("DOMContentLoaded", function () {
    const validateIdPerson =()=>{
        const idPerson = sessionStorage.getItem("idPerson") || null;
        if(!idPerson){
            window.location.href = "/index.html";
        }
        return idPerson;
    }

    validateIdPerson();

    function logout(e){
      e.preventDefault();
      sessionStorage.removeItem("idPerson");
      window.location.href = "/index.html";
    }

    const logoutBtn = document.getElementById("logout-btn");

    logoutBtn.addEventListener("click",logout);

    const api = new API();

    const listElements = [];
    const listChatStages=[]

    const btn_send = document.getElementById("send-btn");
    const btn_clear = document.getElementById("clear-btn");
    const txt_prompt = document.getElementById("txt-prompt");
    const loader_chat = document.getElementById("loader-chat");
    const response_ia = document.getElementById("response-ia");

    function getValues(idForm) {
      const form = document.getElementById(idForm);
      const formData = Array.from(new FormData(form));
      let data = {
        prompt: "",
      };
      formData.map(([name, value]) => {
        data.prompt = value;
      });
      return data;
    }
    

    const loader = document.querySelector(".container-loader");

    function showLoad(){
        loader.classList.remove("hidden");
    }
    function hideLoad(){
        loader.classList.add("hidden");
    }

    function clearAll(){
      listElements.length = 0;
      response_ia.textContent = "";
      txt_prompt.value = "";
      response_ia.classList.add("hidden");
      btn_clear.setAttribute("disabled", "true");
      txt_prompt.removeAttribute("readonly");
    }


    function sanitizerText(text){
      return text.replace(/\\u003c/g, "<")
        .replace(/\\u003e/g, ">")
        .replace(/\\u0026/g, "&")
        .replace(/\\n/g, "")
        .replace(/\\\\/g, "\\")
        .replace(/\\"/g, '"')
        .replace(/\\/g, "")
        .replace(`"html":"<section`, "'html':`<section")
        .trim();
    }

    function adviseStatus(text) {
      let isError = false;
      text = sanitizerText(text)
      if (text == "2" || Number(text) ==2) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "El mensaje no corresponde a un problema algorítmico.",
          confirmButtonText: "Aceptar",
        });
        isError = true;
        response_ia.classList.add("hidden");
      }
      if (text == "3" || Number(text)==3) {
        Swal.fire({
          icon: "info",
          title: "Información",
          text: "El mensaje carece de suficiente información para proporcionar una solución.",
          confirmButtonText: "Aceptar",
        });
        isError = true;
        response_ia.classList.add("hidden");
      }
      return isError;
    }

    function extractConstructBlock(text) {
      const start = text.indexOf("construct_1005[");
      const end = text.indexOf("]finconstruct_1005");

      if (start === -1 || end === -1) {
        console.error("No se encontró bloque construct_1005");
        return null;
      }

      // Extraer el bloque exacto
      let jsonPart = text.slice(start + "construct_1005[".length, end);

      // 2️Limpiar saltos y comillas escapadas (por si Gemini las mete)
      jsonPart = jsonPart
        .replace(/\\u003c/g, "<")
        .replace(/\\u003e/g, ">")
        .replace(/\\u0026/g, "&")
        .replace(/\\n/g, "<br>")
        .replace(/\\\\/g, "\\")
        .replace(/\\"/g, '"')
        .replace(/\\/g, "") // eliminar el caracter \
        .replace(`"html":"<section`, "'html':`<section")
        .replace(`</section>"},`, "</section>`},")
        .trim();

        if(adviseStatus(jsonPart)){
          response_ia.classList.add("hidden");
          return null;
        }else{
          jsonPart=jsonPart.split(`{"titulo":"`).filter(Boolean);
          for(let stringsElements of jsonPart){
            stringsElements = sanitizerText(stringsElements);
            let object = {
              description: "",
            }
            object.description = stringsElements;
            listChatStages.push(object);
            stringsElements = stringsElements.split(`html`);
            console.log(stringsElements);
            listElements.push(stringsElements);
          }
        }
        
    }

    function insertToPromptArea(text) {
      response_ia.appendChild(document.createRange().createContextualFragment(text));
    }

    async function sendPrompt(data) {
      try {
        loader_chat.classList.remove("hidden");
        btn_send.disabled = true;
        const response = await api.postPrompt(data);
        extractConstructBlock(response.content);

        listElements.forEach((element) => {
          let title = element[0];
          title = title.substring(0, title.length - 3); // Eliminar '",'

          let htmlContent = element[1].trim();
          htmlContent = htmlContent.substring(3, htmlContent.length - 7); // Eliminar la comilla final
          insertToPromptArea(htmlContent);
          
        });
        response_ia.classList.remove("hidden");
        btn_clear.removeAttribute("disabled");
        txt_prompt.setAttribute("readonly", "true");
      } catch (error) {
        console.error("Error sending prompt:", error);
        btn_send.removeAttribute("disabled");
      } finally {
        loader_chat.classList.add("hidden");
      }
    }

    btn_send.addEventListener("click", function (e) {
      e.preventDefault();
      if(txt_prompt.value.trim() === "") {
        Swal.fire({
          icon: "warning",
          title: "Advertencia",
          text: "El campo del prompt no puede estar vacío.",
          confirmButtonText: "Aceptar",
        });
        return;
      };
      let data = getValues("chat-form");
      sendPrompt(data);
    });

    async function savePrompt() {
      showLoad();
      try {
        const response = await api.savePrompt({listChatStages, idPerson: validateIdPerson()});
        btn_send.removeAttribute("disabled");
        Swal.fire({
          icon: "success",
          title: "Éxito",
          text: "Prompts guardados correctamente.",
          confirmButtonText: "Aceptar",
        });
        
        clearAll();
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Hubo un error al guardar los prompts.",
          confirmButtonText: "Aceptar",
        })
      }finally {
        hideLoad();
      }
    }

    btn_clear.addEventListener("click", function (e) {
      e.preventDefault();
      savePrompt();
    });
});
