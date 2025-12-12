const { mdToPdf } = require("md-to-pdf");
const fs = require("fs");
const path = require("path");

async function convertUsersSeedToPdf() {
  const markdownFile = path.join(__dirname, "USERS_TUNISIAN_SEED.md");
  const outputFile = path.join(__dirname, "USERS_TUNISIAN_SEED.pdf");

  console.log("🔄 Conversion de la liste des utilisateurs tunisiens en PDF...");
  console.log(`📄 Fichier source: ${markdownFile}`);
  console.log(`📑 Fichier de sortie: ${outputFile}`);

  try {
    const pdf = await mdToPdf(
      { path: markdownFile },
      {
        dest: outputFile,
        pdf_options: {
          format: "A4",
          margin: {
            top: "2cm",
            right: "2cm",
            bottom: "2cm",
            left: "2cm",
          },
          printBackground: true,
        },
      }
    );

    if (pdf) {
      fs.writeFileSync(outputFile, pdf.content);
      console.log("✅ Conversion réussie !");
      console.log(`📑 PDF créé: ${outputFile}`);
      console.log(
        `📊 Taille du fichier: ${(pdf.content.length / 1024 / 1024).toFixed(
          2
        )} MB`
      );
      console.log(
        "\n✨ Le PDF des utilisateurs (identifiants + rôles + mots de passe) est prêt."
      );
    } else {
      console.log("❌ Erreur: Aucun PDF généré");
    }
  } catch (error) {
    console.error("❌ Erreur lors de la conversion:", error.message);
    console.log("\n💡 Vérifiez que les dépendances `md-to-pdf` et `puppeteer` sont bien installées.");
  }
}

convertUsersSeedToPdf();



