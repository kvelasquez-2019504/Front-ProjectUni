document.addEventListener("DOMContentLoaded", function() {
    const api = new API();
    //Forms
    const login_form = document.getElementById("login-form");
    const register_form = document.getElementById("register-form");

    //Botones
    const btn_login = document.getElementById("btn-login");
    const btn_register = document.getElementById("btn-register");
    const btn_cancel = document.getElementById("btn-cancel");
    const btn_create_account = document.getElementById("btn-create-account");

    //Inputs
    const txt_email = document.getElementById("email");
    const txt_reg_email = document.getElementById("reg-email");
    const txt_password = document.getElementById("password");
    const txt_reg_password = document.getElementById("reg-password");
    const txt_username = document.getElementById("reg-username");

    const loader = document.querySelector(".container-loader");

    function getValues(idForm) {
        const form = document.getElementById(idForm);
        const formData = Array.from(new FormData(form));
        let data = formData.map(([name, value]) => {
            return { [name]: value };
        });
        return data;
    }

    function showLoad(){
        loader.classList.remove("hidden");
    }
    function hideLoad(){
        loader.classList.add("hidden");
    }

    async function loginUser(data) {
        showLoad();
        try{
            const response = await api.login(data);
            sessionStorage.setItem("idPerson", response.idPerson);
            if (response ) {
                Swal.fire({
                    icon: 'success',
                    title: 'Inicio de sesión exitoso',
                    text:"Bienvenido",
                }).then((val) => {
                    if(val.isConfirmed){
                        window.location.href = "./pages/chat-bot.html";
                    }
                });
            }
        }catch (error){
            switch(error.status){
                case 400:
                    if(error.responseText !== ""){
                        Swal.fire({
                            icon: 'error',
                            title: error.responseText || 'Credenciales incorrectas',
                        })
                    }else{
                        Swal.fire({
                            icon: 'error',
                            title: 'El usuario no existe',
                            confirmButtonText: 'Aceptar'
                        });
                    }
                    break;
                
            }
        }finally{
            hideLoad();
        }
    }

    function sanitizerInput(value, name, type) {
        switch(name) {
            case "username":
                value = value.replace(/[^\p{L}\s']/gu, '');// acepta solo letras, espacios y letras acentuadas
                return value;
                break;
            case "email":
                value = value.trim().toLowerCase();
                value = value.replace(/[^\w@.-]/g, '');
                return value;
                break;
            case "password":
                value = value;
                return value;
                break;
            default:
                return value;
        }
    }

    function clearForm(idForm) {
        const form = document.getElementById(idForm);
        form.reset();
    }

    btn_login.addEventListener("click", async function(event) {
        event.preventDefault();
        let [email, password] = getValues("login-form");
        loginUser({ ...email, ...password });
    });

    login_form.addEventListener("input", function(event) {
        event.preventDefault();
        const { name, value } = event.target;
        const sanitizedValue = sanitizerInput(value, name);
        event.target.value = sanitizedValue;
        switch(name) {
            case "email":
            case "password":
                if(txt_email.value != "" && txt_password.value != "") {
                    btn_login.removeAttribute("disabled");
                } else btn_login.setAttribute("disabled", true);
                break;
        }
    });

    register_form.addEventListener("input", function(event) {
        event.preventDefault();
        const { name, value } = event.target;
        const sanitizedValue = sanitizerInput(value, name);
        event.target.value = sanitizedValue;
        switch(name) {
            case "username":
            case "email":
            case "password":
                if(txt_reg_email.value != "" && txt_reg_password.value != "" && txt_username.value != "") {
                    btn_create_account.removeAttribute("disabled");
                } else btn_create_account.setAttribute("disabled", true);
                break;
        }
    });

    async function createUser(data) {
        showLoad();
        try{
            const response = await api.register(data);
            sessionStorage.setItem("idPerson", response.idPerson);
            if (response ) {
                Swal.fire({
                    icon: 'success',
                    title: 'Registro exitoso',
                    text:"Bienvenido a la plataforma",
                }).then((val) => {
                    if(val.isConfirmed){
                        window.location.href = "./pages/chat-bot.html";
                    }
                });
            }
        }catch (error){
            switch(error.status){
                case 400:
                    if(error.responseText !== ""){
                        Swal.fire({
                            icon: 'error',
                            title: error.responseText || 'Credenciales incorrectas',
                        })
                    }else{
                        Swal.fire({
                            icon: 'error',
                            title: 'El usuario no existe',
                            confirmButtonText: 'Aceptar'
                        });
                    }
                    break;
                
            }
        }finally{
            hideLoad();
        }
    }

    btn_create_account.addEventListener("click", async function(event) {
        event.preventDefault();
        let [username, email, password] = getValues("register-form");
        createUser({ ...username, ...email, ...password });
    });

    btn_register.addEventListener("click", function(event) {
        event.preventDefault();
        login_form.classList.add("hidden");
        register_form.classList.remove("hidden");
    });

    btn_cancel.addEventListener("click", function(event) {
        event.preventDefault();
        register_form.classList.add("hidden");
        login_form.classList.remove("hidden");
        clearForm("register-form");
    });
});