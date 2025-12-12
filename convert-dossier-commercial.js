const { mdToPdf } = require('md-to-pdf');
const fs = require('fs');
const path = require('path');

async function convertDossierCommercialToPdf() {
  const markdownFile = path.join(__dirname, 'DOSSIER_COMMERCIAL.md');
  const outputFile = path.join(__dirname, 'DOSSIER_COMMERCIAL.pdf');
  const cssFile = path.join(__dirname, 'dossier-commercial-styles.css');

  console.log('🔄 Conversion du Dossier Commercial en PDF...');
  console.log(`📄 Fichier source: ${markdownFile}`);
  console.log(`📑 Fichier de sortie: ${outputFile}`);

  try {
    const pdf = await mdToPdf(
      { path: markdownFile },
      {
        dest: outputFile,
        pdf_options: {
          format: 'A4',
          margin: {
            top: '2cm',
            right: '2cm',
            bottom: '2cm',
            left: '2cm',
          },
          printBackground: true,
        },
        stylesheet: cssFile,
      }
    );

    if (pdf) {
      fs.writeFileSync(outputFile, pdf.content);
      console.log('✅ Conversion réussie !');
      console.log(`📑 PDF créé: ${outputFile}`);
      console.log(`📊 Taille du fichier: ${(pdf.content.length / 1024 / 1024).toFixed(2)} MB`);
      console.log('\n✨ Le dossier commercial est maintenant disponible en format PDF !');
    } else {
      console.log('❌ Erreur: Aucun PDF généré');
    }
  } catch (error) {
    console.error('❌ Erreur lors de la conversion:', error.message);
    console.log('\n💡 Solutions alternatives:');
    console.log('1. Vérifiez que md-to-pdf est installé: npm install md-to-pdf');
    console.log('2. Ou utilisez Pandoc:');
    console.log('   pandoc DOSSIER_COMMERCIAL.md -o DOSSIER_COMMERCIAL.pdf --pdf-engine=xelatex -V geometry:margin=2cm --toc');
    console.log('3. Ou utilisez un service en ligne:');
    console.log('   - https://www.markdowntopdf.com/');
    console.log('   - https://dillinger.io/');
    process.exit(1);
  }
}

convertDossierCommercialToPdf();
