    const ReagentData = (() => {
      const REAGENT_GROUPS = `Acids & halogens|HBr:HBr,HCl:HCl,HI:HI,Br2:Br₂,Cl2:Cl₂,I2:I₂,NBS:NBS,HNO3:HNO₃,H2SO4:H₂SO₄ (conc.),H3O:H⁺ / H₃O⁺ (dilute),ZnCl2:ZnCl₂ (Lucas)
Bases & nucleophiles|HO:NaOH / KOH,NaHCO3:NaHCO₃,SodaLime:NaOH + CaO (soda lime),NaNH2:NaNH₂,NaOEt:NaOEt,NaCN:NaCN,AgCN:AgCN,NaN3:NaN₃,HN3:HN₃ / H₂SO₄,KNO2:KNO₂,AgNO2:AgNO₂,NH3:NH₃,RNH2:CH₃NH₂,NH2OH:NH₂OH,N2H4:NH₂NH₂,PhNHNH2:PhNHNH₂ / 2,4-DNP,NaHSO3:NaHSO₃,NaI:NaI,tBuOK:t-BuOK,H2O:H₂O / ROH,EtOH:Ethanol (reductant),PhOH:Phenol,PhN2:PhN₂⁺Cl⁻,PhH:Benzene,PhSO2Cl:PhSO₂Cl (Hinsberg)
Reductants & hydroboration|H2:H₂,Ni:Ni / Pt,Lindlar:Pd / BaSO₄ (Lindlar),Na:Na,NH3l:liq. NH₃,HgSO4:HgSO₄,BH3:BH₃·THF,H2O2:H₂O₂,DIBAL:DIBAL-H,SnCl2:SnCl₂,NaBH4:NaBH₄,LiAlH4:LiAlH₄,Sn:Sn,Fe:Fe,Zn:Zn,NH4Cl:NH₄Cl,ZnHg:Zn–Hg,RedP:P (red)
Oxidants & peracids|PCC:PCC,Cu573:Cu, 573 K,CrO2Cl2:CrO₂Cl₂,Tollens:Ag(NH₃)₂⁺ (Tollens),Fehling:Fehling’s / Cu²⁺,KMnO4:KMnO₄,K2Cr2O7:K₂Cr₂O₇,O3:O₃,O2:O₂,mCPBA:m-CPBA / RCO₃H,OsO4:OsO₄,ZnW:Zn / H₂O,ROOR:Peroxide
Building C–C & rearrangements|Mg:Mg,CHCl3:CHCl₃,CO:CO,RMgBr:CH₃MgBr,CO2:CO₂,CH3Cl:CH₃Cl,RBr:CH₃Br,AcCl:CH₃COCl,Acetone:CH₃COCH₃ (acetone),MVK:Methyl vinyl ketone (but-3-en-2-one),iPrOH:Propan-2-ol,AlOiPr3:Al(OiPr)₃,EthanalHO:Ethanal, HO⁻,Ac2O:(CH₃CO)₂O,PhCOCl:PhCOCl,HCHO:HCHO,Wittig:Ph₃P=CH₂ (Wittig),Malonic:CH₂(CO₂Et)₂,BrCH2CO2Et:Ethyl bromoacetate,AlOEt3:Al(OEt)₃,MaleicAnh:Maleic anhydride
Activators & converters|FeBr3:FeBr₃,AlCl3:AlCl₃,SOCl2:SOCl₂,PCl5:PCl₅,PCl3:PCl₃,PBr3:PBr₃,P2O5:P₂O₅,NaNO2:NaNO₂,NH42S:(NH₄)₂S,CuCN:CuCN,CuBr:CuBr,CuCl:CuCl,Cr2O3:Cr₂O₃ / V₂O₅ (on Al₂O₃),Cu:Cu (Gattermann / Ullmann),KI:KI,HBF4:HBF₄,H3PO2:H₃PO₂,AgF:AgF,Ag2O:Ag₂O,Br2Ag:Ag⁺ (Hunsdiecker),Elec:Electrolysis,Heat:Heat only (Δ),RedHotFe:Red-hot Fe tube`
        .split('\n').map(l => {const [t, c] = l.split('|'); return [t, c.split(/,(?=[A-Za-z0-9]+:)/).map(x => x.split(':'))];});
      const REAGENT_NAMES = Object.fromEntries(REAGENT_GROUPS.flatMap(g => g[1]));
      const CONDITIONS = {
        solv: [['Any', ''], ['Water', 'w'], ['Alcohol', 'a'], ['Dry ether', 'e'], ['Acetone / DMSO', 'p']],
        temp: [
          {v: 0, short: 'Cold', label: 'Cold (< 5 °C)', action: 'Cool to Cold', color: '#83a598', title: 'Cold: below 5 °C (ice bath or dry ice / −78 °C)'},
          {v: 1, short: 'Room', label: 'Room (~25 °C)', action: 'Set Room temp', color: '#ebdbb2', title: 'Room temperature: roughly 25 °C'},
          {v: 2, short: 'Warm', label: 'Warm (~40–150 °C)', action: 'Warm it', color: '#fe8019', title: 'Warm: roughly 40–150 °C'},
          {v: 3, short: 'Hot', label: 'Hot (~150–300 °C)', action: 'Heat it', color: '#fb4934', title: 'Hot: roughly 150–300 °C'},
          {v: 4, short: 'Very hot', label: 'Very hot (> 300 °C)', action: 'Make it Very hot', color: '#fb4934', title: 'Very hot: above 300 °C (≥ 573 K / high pressure)'}
        ]
      };
      const VIS = {
        decol: {liq: '#ebdbb2', op: .12},
        bromine: {liq: '#fb4934', op: .28},
        purple: {liq: '#d3869b', op: .34},
        cuBlue: {liq: '#83a598', op: .34},
        crOrange: {liq: '#fe8019', op: .32},
        crGreen: {liq: '#8ec07c', op: .30},
        silverMir: {liq: '#ebdbb2', op: .15, mirror: true},
        whitePpt: {liq: '#ebdbb2', op: .14, ppt: '#ebdbb2'},
        yellowPpt: {liq: '#fabd2f', op: .20, ppt: '#fabd2f'},
        orangePpt: {liq: '#fe8019', op: .22, ppt: '#fe8019'},
        redPpt: {liq: '#83a598', op: .16, ppt: '#fb4934'},
        brownPpt: {liq: '#a89984', op: .16, ppt: '#a89984'},
        cloudy3: {liq: '#ebdbb2', op: .22, turbid: .55},
        cloudy2: {liq: '#ebdbb2', op: .18, turbid: .28},
        azoOrange: {liq: '#fe8019', op: .36},
        azoYellow: {liq: '#fabd2f', op: .34},
        liebermann: {liq: '#8ec07c', op: .36},
        gas: {gas: true}
      };
      const REAGENT_TINTS = {
        Br2: ['#fb4934', .28], KMnO4: ['#d3869b', .32], I2: ['#fabd2f', .26],
        Fehling: ['#83a598', .32], K2Cr2O7: ['#fe8019', .30], CrO2Cl2: ['#fb4934', .26],
        PhNHNH2: ['#fe8019', .20]
      };
      return {REAGENT_GROUPS, REAGENT_NAMES, CONDITIONS, VIS, REAGENT_TINTS};
    })();
