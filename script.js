class Fraccion {
    constructor(num, den = 1) {
        if (typeof num === 'string') {
            num = num.trim();
            if (num === '') num = '0';
            if (num.includes('/')) {
                let partes = num.split('/');
                num = parseInt(partes[0]);
                den = parseInt(partes[1]);
            } else {
                num = parseFloat(num);
                if (isNaN(num)) num = 0;
                // Convertir decimal a fracción
                let decimales = (num.toString().split('.')[1] || '').length;
                den = Math.pow(10, decimales);
                num = Math.round(num * den);
            }
        }
        if (den === 0) throw new Error("Denominador cero");
        if (den < 0) { num = -num; den = -den; }
        let mcd = this.mcd(Math.abs(num), Math.abs(den));
        this.num = num / mcd;
        this.den = den / mcd;
    }

    mcd(a, b) {
        return b === 0? a : this.mcd(b, a % b);
    }

    sumar(otra) {
        return new Fraccion(
            this.num * otra.den + otra.num * this.den,
            this.den * otra.den
        );
    }

    restar(otra) {
        return new Fraccion(
            this.num * otra.den - otra.num * this.den,
            this.den * otra.den
        );
    }

    multiplicar(otra) {
        return new Fraccion(this.num * otra.num, this.den * otra.den);
    }

    dividir(otra) {
        if (otra.num === 0) throw new Error("División por cero");
        return new Fraccion(this.num * otra.den, this.den * otra.num);
    }

    esCero() {
        return this.num === 0;
    }

    toString() {
        if (this.den === 1) return this.num.toString();
        if (this.num === 0) return "0";
        return this.num + "/" + this.den;
    }
}

function resolver() {
    try {
        let m = [
            [
                new Fraccion(document.getElementById("e11").value || "0"),
                new Fraccion(document.getElementById("e12").value || "0"),
                new Fraccion(document.getElementById("e13").value || "0"),
                new Fraccion(document.getElementById("e14").value || "0")
            ],
            [
                new Fraccion(document.getElementById("e21").value || "0"),
                new Fraccion(document.getElementById("e22").value || "0"),
                new Fraccion(document.getElementById("e23").value || "0"),
                new Fraccion(document.getElementById("e24").value || "0")
            ],
            [
                new Fraccion(document.getElementById("e31").value || "0"),
                new Fraccion(document.getElementById("e32").value || "0"),
                new Fraccion(document.getElementById("e33").value || "0"),
                new Fraccion(document.getElementById("e34").value || "0")
            ]
        ];

        let pasos = "MATRIZ INICIAL\n";
        pasos += mostrarMatriz(m);

        // Gauss-Jordan con pivoteo parcial
        for (let i = 0; i < 3; i++) {
            // Buscar pivote no cero e intercambiar filas si hace falta
            if (m[i][i].esCero()) {
                let cambio = false;
                for (let k = i + 1; k < 3; k++) {
                    if (!m[k][i].esCero()) {
                        [m[i], m[k]] = [m[k], m[i]];
                        pasos += `\nIntercambiar R${i+1} <-> R${k+1}\n`;
                        pasos += mostrarMatriz(m);
                        cambio = true;
                        break;
                    }
                }
                if (!cambio) {
                    document.getElementById("resultado").innerHTML =
                        `<span class="error">Sistema sin solución única. Pivote cero en columna ${i+1}</span>`;
                    return;
                }
            }

            // Hacer pivote = 1
            let pivote = m[i][i];
            if (pivote.num!== pivote.den) {
                for (let j = 0; j < 4; j++) {
                    m[i][j] = m[i][j].dividir(pivote);
                }
                pasos += `\nR${i+1} = R${i+1} / (${pivote.toString()})\n`;
                pasos += mostrarMatriz(m);
            }

            // Hacer ceros en la columna
            for (let k = 0; k < 3; k++) {
                if (k!== i &&!m[k][i].esCero()) {
                    let factor = m[k][i];
                    for (let j = 0; j < 4; j++) {
                        m[k][j] = m[k][j].restar(factor.multiplicar(m[i][j]));
                    }
                    pasos += `\nR${k+1} = R${k+1} - (${factor.toString()})R${i+1}\n`;
                    pasos += mostrarMatriz(m);
                }
            }
        }

        pasos += "\nSOLUCIÓN