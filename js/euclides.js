document.addEventListener("DOMContentLoaded", function () {
    const validateIdPerson =()=>{
        const idPerson = sessionStorage.getItem("idPerson") || null;
        if(!idPerson){
            window.location.href = "/index.html";
        }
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

});
