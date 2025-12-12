const Tableau = ({
  colonnes = [],
  afficherLigne,
  donnees = [],
}: {
  colonnes?: { enTete: string; cle: string; classeNom?: string }[];
  afficherLigne: (element: any) => React.ReactNode;
  donnees?: any[];
}) => {
  return (
    <div className="responsive-table mt-6">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gradient-to-r from-primary-50 to-purple-50 border-b-2 border-primary-200">
            {(colonnes ?? []).map((col) => (
              <th
                key={col.cle}
                className={`${col.classeNom} px-4 py-4 text-left text-sm font-bold font-display text-primary-700 uppercase tracking-wide`}
              >
                {col.enTete}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-100">
          {(donnees ?? []).map((element) => afficherLigne(element))}
        </tbody>
      </table>
    </div>
  );
};

export default Tableau;
