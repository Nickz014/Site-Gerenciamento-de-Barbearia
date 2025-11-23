from flask import Flask, render_template, request, redirect, url_for

app = Flask(__name__)

# Lista de usuários
usuarios = {
    "admin": "1234",
    "barbeiro": "abcd"
}

@app.route("/")
def home():
    return render_template("home.html")

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        usuario = request.form["username"]
        senha = request.form["password"]

        if usuario in usuarios and usuarios[usuario] == senha:
            return redirect(url_for("dashboard"))
        else:
            return render_template("login.html", error="Usuário ou senha incorretos!")
        
        # GET > Mostra o formulário normalmente
    return render_template("login.html")

@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")

@app.route("/agendamentos")
def agendamentos():
    return render_template("agendamentos.html")

if __name__ == "__main__":
    app.run(debug=True)