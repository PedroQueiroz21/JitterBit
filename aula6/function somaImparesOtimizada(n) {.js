function inverterPalavra(palavra) {
  // 1. split(""): transforma a string em um array de letras
  // 2. reverse(): inverte a ordem dos itens no array
  // 3. join(""): junta as letras do array de volta em uma string
  return palavra.split("").reverse().join("");
}

// Teste:
console.log(inverterPalavra("javascript")); // Saída: "tpircsavaj"