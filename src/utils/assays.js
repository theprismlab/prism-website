export const ASSAYS = {
  MTS: {
    id: 'MTS',
    screen: 'MTS',
    screenFull: 'Medium Throughput Screen',
    testAgents: 'Small molecule single agents',
    numCellLines: '~900 (full PRISM cell set)',
    doseScheme: `<ul><li>8-point dose, 3-fold dilution</li></ul>`,
    timePoint: '5-day',
    description:
      "DMSO-soluble small molecules are plated with an Echo Acoustic Liquid handler using acoustic transfer and frozen prior to cell plating. Cells are then thawed and plated onto compound assay ready plates (ARP's).",
    image: 'PRISM_Assay_Workflow__MTS.png',
  },
  CPS: {
    id: 'CPS',
    screen: 'CPS',
    screenFull: 'Combination PRISM Screen',
    testAgents: 'Small molecule combinations',
    numCellLines: '~900 (full PRISM cell set)',
    doseScheme: `<ul>
                    <li>7-point dose, 3-fold dilution (treatment agent)</li>
                    <li>1-point dose (anchor agent)</li>
                    <li>Test agents are screened at dose alone and in combination</li>
                </ul>`,
    timePoint: '5-day',
    description: `Like the 5-day, single agent assay, DMSO-soluble small molecules in combination are plated with an Echo Acoustic Liquid handler using acoustic transfer and frozen prior to cell plating. Cells are then thawed and plated onto compound assay ready plates (ARP's). For more information, review the <a href="https://theprismlab.org/white-papers/multiplexed-cancer-cell-line-combination-screening-using-prism" target="_blank">CPS white paper</a> and explore our <a href="https://theprismlab.org/portal/projects/CPS009/CPS_WHITEPAPER/compounds" target="_blank">public dataset</a> on the PRISM Portal.`,
    image: 'PRISM_Assay_Workflow__CPS.png',
  },
  APS: {
    id: 'APS',
    screen: 'APS',
    screenFull: 'Aqueous PRISM Screen',
    testAgents: 'Antibodies, ADCs, growth-inhibiting cytokines, aqueous test agents',
    numCellLines: '~900 (full PRISM cell set)',
    doseScheme: `8-point dose, 3-fold dilution`,
    timePoint: '5-day',
    description: `Cells are plated first into 384-well plates followed by the Echo transfer of aqueous test agents. This method gives us the highest quality data and does not freeze the aqueous reagents. For more information, review the <a href='https://theprismlab.org/white-papers/prism-high-throughput-screening-of-antibody-drug-conjugates-uncovers-clinically-relevant-targets' target='_blank'>ADC white paper</a> and explore our <a href='https://theprismlab.org/portal/projects/MRSN001/ADC_WHITEPAPER/compounds' target='_blank'>public dataset</a> on the PRISM Portal.`,
    image: 'PRISM_Assay_Workflow__APS.png',
  },
  AIR: {
    id: 'AIR',
    screen: 'AIR',
    screenFull: 'Antibody Internalization Reporter',
    testAgents: 'Antibodies (IgG isotype, containing human or humanized Fc region)',
    numCellLines: '~900 (full PRISM cell set)',
    doseScheme: `<ul><li>8-point dose, 3-fold dilution</li></ul>`,
    timePoint: '5-day',
    description: `Unconjugated antibodies are first mixed with a cytotoxic payload via a secondary drug-conjugate prior to screening. Like the APS assay, cells are then plated into 384-well plates followed by the Echo transfer of test agents. For more information, review the <a href='https://theprismlab.org/white-papers/prism-high-throughput-screening-of-antibody-drug-conjugates-uncovers-clinically-relevant-targets' target='_blank'>ADC white paper</a> and explore our <a href='https://theprismlab.org/portal/projects/MRSN001/ADC_WHITEPAPER/compounds' target='_blank'>public dataset</a> on the PRISM Portal.`,
    image: 'PRISM_Assay_Workflow__AIR.png',
  },
  EPS: {
    id: 'EPS',
    screen: 'EPS',
    screenFull: 'Extended PRISM Screen',
    testAgents: 'Small molecule single agents',
    numCellLines: '~900 (full PRISM cell set)',
    doseScheme: `<ul><li>8-point dose, 3-fold dilution</li></ul>`,
    timePoint: '10-day',
    description: `For the extended day assay, DMSO-soluble small molecules are plated into 96-well plates and then frozen. Cell pools are plated on assay ready plates on day 0, and additional media is re-added on day 6. Cell pools are lysed on day 10, after which gDNA is PCR'ed and then sequenced.`,
    image: 'PRISM_Assay_Workflow__EPS.png',
  },
};
