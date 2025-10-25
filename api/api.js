class API {
    static BASE_URL = "http://localhost:8080/projectuniapi";

    constructor () {
        console.log("API initialized");
    }

    ///!--- POST PROMPT IA RESOLVER ---!///
    async postPrompt(data) {
        return $.ajax({
            url: `${API.BASE_URL}/ia/consult`,
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(data),
            success: function(response) {
                return response;
            },
            error: function({xhr, status, error}) {
                console.error("Error occurred:", error);
                throw new Error("API request failed");
            }
        });
    }


    ///!--- SAVE PROMPT IA ---!///
    async savePrompt(data) {
        return $.ajax({
            url: `${API.BASE_URL}/ia/save`,
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(data),
            success: function(response) {
                return response;
            },
            error: function({xhr, status, error}) {
                console.error("Error occurred:", error);
                throw new Error("API request failed");
            }
        });
    }

    ///!--- POST EUCLIDES ---!///
    async postEuclides(data) {
        return $.ajax({
            url: `${API.BASE_URL}/euclides/`,
            method: 'POST',
            contentType: 'application/json',
            dataType: 'json',
            data: JSON.stringify(data)
        });
    }

    // !! -- AUTHENTICATION -- !!
    async login(credentials) {
        return $.ajax({
            url: `${API.BASE_URL}/person/auth`,
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(credentials)
        });
    }

    async register(userInfo) {
        return $.ajax({
            url: `${API.BASE_URL}/person/register`,
            method: "POST",
            contentType: "application/json",
            data: JSON.stringify(userInfo),
            success: function(response) {
                return response;
            },
        });
    }


}