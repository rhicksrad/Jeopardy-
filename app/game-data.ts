export type Clue = {
  clue: string;
  response: string;
  source: string;
  value: number;
};

export type Category = { title: string; source: string; clues: Clue[] };
export type Game = {
  id: string;
  title: string;
  subtitle: string;
  chapterRange: string;
  categories: Category[];
  final: Omit<Clue, 'value'>;
};

type Fact = [clue: string, response: string, source?: string];

export const category = (title: string, source: string, facts: Fact[]): Category => ({
  title,
  source,
  clues: facts.map(([clue, response, clueSource], index) => ({ clue, response, source: clueSource ?? source, value: (index + 1) * 100 })),
});

export const games: Game[] = [
  {
    id: 'initial-stabilization',
    title: 'The First Five Minutes',
    subtitle: 'Assessment, triage, CPR, shock, and immediate ICU priorities',
    chapterRange: 'Parts I–II · Chapters 1–14',
    categories: [
      category('Primary Survey', 'Chs. 1–2 · Physical Examination & Patient Triage', [
        ['This five-letter primary survey extends the ABCs to include disability and external assessment.', 'What is ABCDE?', 'Ch. 2 · Patient Triage'],
        ['This gum finding should be interpreted alongside perfusion rather than used alone.', 'What is mucous membrane color?'],
        ['A capillary refill time longer than this many seconds may indicate poor perfusion.', 'What is 2 seconds?'],
        ['This pulse quality comparison can reveal a pulse deficit in an arrhythmic patient.', 'What is simultaneous auscultation and pulse palpation?'],
        ['This triage principle treats the most life-threatening abnormality before a complete diagnosis.', 'What is stabilization before definitive diagnosis?'],
      ]),
      category('Triage Logic', 'Chs. 2–3 · Patient Triage & Survival Prediction', [
        ['Within the primary survey, assessment of this structure comes first.', 'What is the airway?', 'Ch. 2 · Patient Triage'],
        ['When several patients arrive at once, this mobility status receives the highest triage priority.', 'What is nonambulatory?', 'Ch. 2 · Patient Triage'],
        ['These repeated objective measurements are more useful than a single isolated value.', 'What are trends?'],
        ['A scoring system estimates risk but never replaces this individualized process.', 'What is clinical judgment?'],
        ['On hospital arrival, this history begins with what happened, when, what was done, and current health problems.', 'What is a quick history?', 'Ch. 2 · Patient Triage'],
      ]),
      category('CPR Core', 'Ch. 4 · Cardiopulmonary Resuscitation', [
        ['Absence of a pulse and effective breathing should trigger this intervention without delay.', 'What is cardiopulmonary resuscitation?'],
        ['During basic life support, these mechanically create forward blood flow.', 'What are chest compressions?'],
        ['This monitoring waveform can help assess ventilation and compression effectiveness during CPR.', 'What is capnography?'],
        ['Ventricular fibrillation and pulseless ventricular tachycardia share this electrical treatment.', 'What is defibrillation?'],
        ['The care phase following return of spontaneous circulation is called this.', 'What is postresuscitation care?'],
      ]),
      category('Shock States', 'Chs. 6 & 10 · Hypotension & Shock', [
        ['Loss of circulating volume produces this broad shock category.', 'What is hypovolemic shock?'],
        ['Failure of the heart as a pump produces this shock category.', 'What is cardiogenic shock?'],
        ['Pathologic vasodilation is central to this shock category.', 'What is distributive shock?'],
        ['This pressure is commonly used as a bedside surrogate for organ perfusion pressure.', 'What is mean arterial pressure?'],
        ['Normal blood pressure does not exclude this earlier, compensated stage of shock.', 'What is compensated shock?'],
      ]),
      category('ICU Red Flags', 'Chs. 5–12 · Frequently Encountered ICU Problems', [
        ['An abnormally low urine output is called this.', 'What is oliguria?'],
        ['Rapid breathing plus inadequate blood oxygen defines these two linked warning signs.', 'What are tachypnea and hypoxemia?'],
        ['A worsening level of consciousness should prompt reassessment of oxygenation, perfusion, glucose, and this neurologic system.', 'What is the central nervous system?'],
        ['This widespread response to an infectious or noninfectious insult can lead to multiple-organ failure and death.', 'What is systemic inflammatory response syndrome, or SIRS?', 'Ch. 11 · Systemic Inflammatory Response Syndrome'],
        ['An infection acquired during hospitalization is described by this term.', 'What is nosocomial?'],
      ]),
      category('Feed the Patient', 'Chs. 13–14 · Enteral & Parenteral Nutrition', [
        ['When the gastrointestinal tract is functional, this route of nutrition is generally preferred.', 'What is enteral nutrition?'],
        ['Feeding through a tube helps preserve this organ system’s structure and function.', 'What is the gastrointestinal tract?'],
        ['Nutrition delivered intravenously is known by this term.', 'What is parenteral nutrition?'],
        ['This complication can occur when a severely malnourished patient is fed too aggressively.', 'What is refeeding syndrome?'],
        ['This measurement should be monitored daily, along with hydration status and laboratory values, during nutritional intervention.', 'What is body weight?', 'Ch. 13 · Enteral Nutrition'],
      ]),
    ],
    final: {
      clue: 'Name the five immediate priorities represented by the ABCDE primary survey used in emergency assessment.',
      response: 'What are airway, breathing, circulation, disability, and external assessment?',
      source: 'Ch. 2 · Patient Triage',
    },
  },
  {
    id: 'respiratory-emergencies',
    title: 'Breathe Easy',
    subtitle: 'Airway crises, oxygen therapy, pulmonary disease, and pleural procedures',
    chapterRange: 'Part III · Chapters 15–34',
    categories: [
      category('Failure to Breathe', 'Ch. 15 · Respiratory Failure', [
        ['Failure of oxygen transfer from lung to blood is this type of respiratory failure.', 'What is hypoxemic respiratory failure?'],
        ['Inadequate carbon dioxide elimination is this type of respiratory failure.', 'What is ventilatory failure?'],
        ['A rising arterial carbon dioxide concentration most directly signals inadequate this.', 'What is alveolar ventilation?'],
        ['This blood sample is the standard for direct PaO₂ and PaCO₂ measurement.', 'What is an arterial blood gas?'],
        ['Fatigue, altered mentation, and worsening gas exchange can signal need for this advanced support.', 'What is mechanical ventilation?'],
      ]),
      category('Airway Access', 'Chs. 16–18 · Upper Airway, Intubation & Tracheostomy', [
        ['This tube secures the airway and permits positive-pressure ventilation.', 'What is an endotracheal tube?'],
        ['Bypassing an obstructed upper airway through a surgical opening is this procedure.', 'What is a tracheostomy?'],
        ['This harsh inspiratory sound often localizes obstruction to the upper airway.', 'What is stridor?'],
        ['A cuff on an endotracheal tube helps create this around the tube.', 'What is an airway seal?'],
        ['Suctioning and humidification are essential because a tracheostomy bypasses this normal conditioning route.', 'What is the upper airway?'],
      ]),
      category('Oxygen Toolkit', 'Ch. 19 · Oxygen Therapy', [
        ['This noninvasive probe estimates arterial hemoglobin oxygen saturation.', 'What is pulse oximetry?'],
        ['This Plexiglas enclosure can deliver a higher FiO₂ than nasal, hood, or flow-by methods, but releases oxygen whenever opened.', 'What is an oxygen cage?'],
        ['Nasal cannulas and nasal catheters deliver oxygen through this route.', 'What is the nasal route?'],
        ['This toxicity risk rises with prolonged exposure to high inspired oxygen concentrations.', 'What is oxygen toxicity?'],
        ['Oxygen supplementation treats hypoxemia while clinicians address this underlying target.', 'What is the cause of impaired gas exchange?'],
      ]),
      category('Lung Under Fire', 'Chs. 21–29 · Pulmonary Edema, Pneumonia & Lung Injury', [
        ['Fluid in the pulmonary interstitium or alveoli is called this.', 'What is pulmonary edema?'],
        ['Inhalation of gastric contents can cause this sterile injury that may progress to infection.', 'What is aspiration pneumonitis?'],
        ['Bilateral lung injury not explained by heart failure characterizes this severe syndrome.', 'What is acute respiratory distress syndrome?'],
        ['Blunt trauma can produce this bruising of lung tissue.', 'What are pulmonary contusions?'],
        ['A clot obstructing pulmonary blood flow causes this emergency.', 'What is pulmonary thromboembolism?'],
      ]),
      category('Pleural Problems', 'Chs. 30–32 · Pleural Disease, Thoracentesis & Thoracostomy', [
        ['Air within the pleural space is called this.', 'What is pneumothorax?'],
        ['Fluid within the pleural space may be sampled or relieved with this procedure.', 'What is thoracentesis?'],
        ['Continuous or repeated pleural drainage may require placement of this device.', 'What is a thoracostomy tube?'],
        ['Pleural disease restricts lung expansion and commonly produces this breathing pattern.', 'What is rapid, shallow breathing?'],
        ['A tension pneumothorax impairs ventilation and this cardiovascular process.', 'What is venous return?'],
      ]),
      category('Respiratory Mimics', 'Chs. 33–34 · Chest Wall Disease & Nonrespiratory Look-Alikes', [
        ['Fractured ribs with a free chest-wall segment create this paradoxically moving injury.', 'What is a flail chest?'],
        ['Severe anemia can mimic respiratory failure by reducing this blood property.', 'What is oxygen-carrying capacity?'],
        ['Metabolic acidosis can drive rapid breathing through this compensatory response.', 'What is respiratory compensation?'],
        ['Pain, anxiety, and stress may cause tachypnea or apparent dyspnea without primary disease of this organ system.', 'What is the respiratory system?', 'Ch. 34 · Nonrespiratory Look-Alikes'],
        ['A careful exam distinguishes true dyspnea from this temperature-related cause of panting.', 'What is hyperthermia?'],
      ]),
    ],
    final: {
      clue: 'This pleural emergency traps progressively more air under pressure, compressing lungs and reducing venous return.',
      response: 'What is tension pneumothorax?',
      source: 'Ch. 30 · Pleural Space Disease',
    },
  },
  {
    id: 'cardiovascular-crises',
    title: 'Code Cardiac',
    subtitle: 'Pump failure, pericardial disease, arrhythmias, and electrical rescue',
    chapterRange: 'Part IV · Chapters 35–53',
    categories: [
      category('Pump Failure', 'Chs. 35–39 · Shock, Ventricular Failure & Cardiomyopathy', [
        ['Inadequate tissue perfusion caused by pump failure is this shock type.', 'What is cardiogenic shock?'],
        ['Left-sided congestive failure commonly produces fluid accumulation here.', 'What are the lungs?'],
        ['This feline myocardial disease is characterized by ventricular wall thickening.', 'What is hypertrophic cardiomyopathy?'],
        ['This canine myocardial disease features ventricular dilation and poor systolic function.', 'What is dilated cardiomyopathy?'],
        ['Degeneration of this left atrioventricular valve is a common cause of canine heart failure.', 'What is the mitral valve?'],
      ]),
      category('Pericardial Pressure', 'Chs. 43–44 · Tamponade & Pericardial Disease', [
        ['Fluid under pressure around the heart causing impaired filling is this syndrome.', 'What is cardiac tamponade?'],
        ['This procedure removes fluid from the pericardial sac.', 'What is pericardiocentesis?'],
        ['Tamponade primarily impairs this diastolic process.', 'What is ventricular filling?'],
        ['Jugular venous distension in tamponade reflects elevated this-sided filling pressure.', 'What is right-sided?'],
        ['Electrical alternans may accompany a heart swinging within this fluid-filled space.', 'What is the pericardial sac?'],
      ]),
      category('Slow Rhythms', 'Ch. 45 · Bradyarrhythmias & Conduction Abnormalities', [
        ['This node normally initiates the heartbeat.', 'What is the sinoatrial node?'],
        ['Failure of atrial impulses to conduct to the ventricles is called this broad disorder.', 'What is atrioventricular block?'],
        ['Third-degree AV block produces independent atrial and ventricular rhythms called this.', 'What is AV dissociation?'],
        ['A symptomatic slow rhythm may require temporary support from this device.', 'What is a pacemaker?'],
        ['Hyperkalemia can slow conduction and alter this bedside tracing.', 'What is the electrocardiogram?'],
      ]),
      category('Fast Rhythms', 'Chs. 46–47 · Supraventricular & Ventricular Tachyarrhythmias', [
        ['A rapid rhythm originating above the ventricles is abbreviated this way.', 'What is SVT?'],
        ['This chaotic atrial rhythm lacks consistent P waves.', 'What is atrial fibrillation?'],
        ['Wide, bizarre complexes at a rapid rate may indicate this ventricular rhythm.', 'What is ventricular tachycardia?'],
        ['Hemodynamic instability determines the urgency of treating this ECG finding.', 'What is a tachyarrhythmia?'],
        ['Clinical signs caused by ventricular tachycardia are determined by these two features.', 'What are its rate and duration?', 'Ch. 47 · Ventricular Tachyarrhythmias'],
      ]),
      category('Cardiac Procedures', 'Chs. 49–52 · Catheters & Pacing', [
        ['Placement of a catheter in an artery permits continuous measurement of this.', 'What is arterial blood pressure?'],
        ['A pulmonary artery catheter can estimate pressures in this vascular circuit.', 'What is the pulmonary circulation?'],
        ['Electrical stimulation delivered through a venous catheter is this pacing method.', 'What is transvenous pacing?'],
        ['Pads delivering pacing impulses through the chest wall perform this method.', 'What is transcutaneous pacing?'],
        ['An arterial line should never be used for routine administration of these.', 'What are medications or fluids?'],
      ]),
      category('Electric Rescue', 'Ch. 53 · Cardioversion & Defibrillation', [
        ['A synchronized shock timed to the R wave is called this.', 'What is cardioversion?'],
        ['An unsynchronized shock for ventricular fibrillation is called this.', 'What is defibrillation?'],
        ['Synchronization reduces the risk of delivering energy during this vulnerable repolarization wave.', 'What is the T wave?'],
        ['This gel or adhesive interface reduces resistance between paddles and skin.', 'What is conductive material?'],
        ['Before shock delivery, the operator loudly confirms that all personnel are in this state.', 'What is clear of the patient?'],
      ]),
    ],
    final: {
      clue: 'This procedure removes pericardial fluid to restore cardiac filling in a patient with tamponade.',
      response: 'What is pericardiocentesis?',
      source: 'Ch. 43 · Cardiac Tamponade and Pericardiocentesis',
    },
  },
  {
    id: 'fluids-electrolytes',
    title: 'The Chemistry of Crisis',
    subtitle: 'Electrolytes, acid–base interpretation, vascular access, and resuscitation fluids',
    chapterRange: 'Parts V–VI · Chapters 54–65',
    categories: [
      category('Sodium & Water', 'Ch. 54 · Sodium Disorders', [
        ['Low serum sodium concentration is called this.', 'What is hyponatremia?'],
        ['High serum sodium generally reflects excess sodium, water deficit, or both and is called this.', 'What is hypernatremia?'],
        ['Rapid correction of chronic sodium disorders risks injury to this organ.', 'What is the brain?'],
        ['Serum sodium is closely tied to the distribution of this solvent between body compartments.', 'What is water?'],
        ['Neurologic signs are a major concern in severe disorders of this electrolyte.', 'What is sodium?'],
      ]),
      category('Potassium Power', 'Ch. 55 · Potassium Disorders', [
        ['A low serum potassium concentration is called this.', 'What is hypokalemia?'],
        ['This high-potassium disorder may produce bradycardia and conduction abnormalities.', 'What is hyperkalemia?'],
        ['Insulin promotes movement of potassium into this location.', 'What are cells?'],
        ['Potassium has major effects on the resting membrane potential of these excitable tissues.', 'What are nerve and muscle?'],
        ['Urinary obstruction may produce dangerous elevation of this electrolyte.', 'What is potassium?'],
      ]),
      category('Mineral Matters', 'Chs. 56–58 · Calcium, Magnesium & Phosphate', [
        ['Low ionized calcium can increase neuromuscular excitability and cause this dramatic sign.', 'What are tremors or tetany?'],
        ['This fraction of calcium is biologically active and preferred for critical assessment.', 'What is ionized calcium?'],
        ['This cation participates in many enzyme reactions and affects cardiac rhythm.', 'What is magnesium?'],
        ['Severe hypophosphatemia can impair ATP production and cause this red-cell complication.', 'What is hemolysis?'],
        ['Total calcium is influenced by the concentration of this plasma protein.', 'What is albumin?'],
      ]),
      category('Acid–Base', 'Chs. 59–60 · Acid-Base Disturbances & Lactic Acidosis', [
        ['A low blood pH defines this state.', 'What is acidemia?'],
        ['This respiratory variable is the major volatile acid component of acid–base analysis.', 'What is carbon dioxide?'],
        ['In conventional acid-base analysis, this calculated value is used as the sole measure of the metabolic contribution.', 'What is bicarbonate concentration?', 'Ch. 59 · Acid-Base Disturbances'],
        ['Poor tissue oxygen delivery can increase production of this acid-associated metabolite.', 'What is lactate?'],
        ['A second primary disorder present with the first creates this type of acid–base disturbance.', 'What is a mixed disorder?'],
      ]),
      category('Get Access', 'Chs. 61–63 · Peripheral, Intraosseous & Central Access', [
        ['A catheter placed in a limb vein is this common access type.', 'What is a peripheral venous catheter?'],
        ['Infusion into the medullary cavity provides this emergency access route.', 'What is intraosseous access?'],
        ['A catheter ending in a great vein near the heart is this access type.', 'What is a central venous catheter?'],
        ['Aseptic technique helps prevent this major catheter complication.', 'What is infection?'],
        ['Intravenous catheters should be observed this often; formal catheter care is performed every 48 hours or as needed if the site is soiled.', 'What is several times a day?', 'Ch. 61 · Peripheral Venous Catheterization'],
      ]),
      category('Fluid Decisions', 'Chs. 64–65 · Daily Fluids, Shock Fluids & Fluid Challenge', [
        ['Daily fluid planning considers replacement, maintenance, and these continuing abnormal losses.', 'What are ongoing losses?'],
        ['A small measured bolus followed by reassessment is called this.', 'What is a fluid challenge?'],
        ['Improved pulse quality, mentation, and pressure after a bolus indicate this.', 'What is fluid responsiveness?'],
        ['Crackles, rising respiratory effort, and weight gain can suggest this complication.', 'What is fluid overload?'],
        ['A shock patient should be reassessed after each bolus rather than automatically receiving this.', 'What is a predetermined total volume?'],
      ]),
    ],
    final: {
      clue: 'This resuscitation technique gives a measured fluid bolus, then immediately reassesses perfusion endpoints before more fluid is given.',
      response: 'What is a fluid challenge?',
      source: 'Ch. 65 · Shock Fluids and Fluid Challenge',
    },
  },
  {
    id: 'transfusion-hematology',
    title: 'Blood, Clots & Consequences',
    subtitle: 'Transfusion medicine, hemostasis, anemia, hemolysis, and blood-film clues',
    chapterRange: 'Ch. 66, Part XI & Ch. 160',
    categories: [
      category('Blood Products', 'Ch. 66 · Transfusion Medicine', [
        ['This component primarily restores oxygen-carrying capacity in an anemic patient.', 'What are red blood cells?'],
        ['This component supplies multiple coagulation factors.', 'What is fresh frozen plasma?'],
        ['A compatibility test between donor red cells and recipient plasma is this test.', 'What is a major crossmatch?'],
        ['Fever, facial swelling, vomiting, or collapse during transfusion should prompt this immediate action.', 'What is stopping the transfusion?'],
        ['All canine and feline recipients should be typed for DEA 1.1 and this feline blood-group system, respectively, before transfusion.', 'What is the feline AB blood-group system?'],
      ]),
      category('Too Much Clot', 'Ch. 117 · Hypercoagulable States', [
        ['A pathologic clot formed within a vessel is called this.', 'What is a thrombus?'],
        ['Vascular injury, stasis, and hypercoagulability form this classic triad.', 'What is Virchow’s triad?'],
        ['A thrombus that travels and obstructs another vessel becomes this.', 'What is an embolus?'],
        ['This lung vascular emergency can result from venous thromboembolism.', 'What is pulmonary thromboembolism?'],
        ['Anticoagulants reduce new clot formation but do not necessarily do this to an existing clot.', 'What is dissolve it?'],
      ]),
      category('Bleeding Badly', 'Ch. 118 · Bleeding Disorders', [
        ['Petechiae and mucosal bleeding often suggest a defect in this phase of hemostasis.', 'What is primary hemostasis?'],
        ['Cavity bleeding and large hematomas often suggest a defect in this phase.', 'What is secondary hemostasis?'],
        ['PT primarily evaluates the extrinsic and this shared pathway.', 'What is the common pathway?'],
        ['aPTT primarily evaluates the intrinsic and this shared pathway.', 'What is the common pathway?'],
        ['Consumptive coagulopathy with both thrombosis and bleeding is abbreviated this way.', 'What is DIC?'],
      ]),
      category('Platelet Problems', 'Ch. 119 · Thrombocytopenia', [
        ['A decreased circulating platelet count is called this.', 'What is thrombocytopenia?'],
        ['Automated low platelet counts should be checked for this microscope-visible artifact.', 'What is platelet clumping?'],
        ['Platelets are central to formation of this initial hemostatic structure.', 'What is the platelet plug?'],
        ['Immune destruction is one mechanism that can lower this cell fragment count.', 'What are platelets?'],
        ['Petechiae are pinpoint hemorrhages commonly associated with disorders of these.', 'What are platelets?'],
      ]),
      category('Red Cell Rescue', 'Chs. 120–121 · Anemia & Acute Hemolysis', [
        ['Reduced red-cell mass is called this.', 'What is anemia?'],
        ['Destruction of erythrocytes is called this.', 'What is hemolysis?'],
        ['In acute or peracute blood-loss anemia, selective peripheral vasoconstriction contributes to pallor and delay in this bedside perfusion time.', 'What is capillary refill time?', 'Ch. 120 · Anemia'],
        ['Regenerative anemia shows marrow response through release of these immature red cells.', 'What are reticulocytes?'],
        ['Hemoglobinemia and hemoglobinuria support this location of red-cell destruction.', 'What is intravascular hemolysis?'],
      ]),
      category('Smear Campaign', 'Ch. 122 & Ch. 160 · Blood Film & Massive Transfusion', [
        ['Small dense red cells lacking central pallor are called these.', 'What are spherocytes?'],
        ['Fragmented red cells are known by this name.', 'What are schistocytes?'],
        ['Microscopic review can verify platelet number and evaluate this red-cell feature.', 'What is morphology?'],
        ['Large-volume replacement of blood components may dilute platelets and these proteins.', 'What are coagulation factors?'],
        ['Progressive hypothermia, persistent acidosis, and inability to establish hemostasis form what this chapter calls this cycle.', 'What is the bloody vicious cycle?', 'Ch. 160 · Massive Transfusion'],
      ]),
    ],
    final: {
      clue: 'This compatibility procedure mixes donor red cells with recipient plasma before transfusion.',
      response: 'What is a major crossmatch?',
      source: 'Ch. 66 · Transfusion Medicine',
    },
  },
  {
    id: 'endocrine-emergencies',
    title: 'Hormones in Havoc',
    subtitle: 'Diabetic crises, glucose disorders, water balance, thyroid, and adrenal emergencies',
    chapterRange: 'Part VII · Chapters 67–76',
    categories: [
      category('DKA', 'Ch. 67 · Diabetic Ketoacidosis', [
        ['Diabetes, ketones, and this acid–base abnormality define DKA.', 'What is metabolic acidosis?'],
        ['This hormone deficiency drives ketone production in DKA.', 'What is insulin?'],
        ['Osmotic diuresis commonly leaves DKA patients deficient in this solvent.', 'What is water?'],
        ['Serum potassium may fall during treatment as insulin moves potassium here.', 'What is into cells?'],
        ['Fluids, insulin, electrolyte management, and treatment of this precipitating factor are core DKA priorities.', 'What is concurrent disease?'],
      ]),
      category('HHS', 'Ch. 68 · Hyperglycemic Hyperosmolar Syndrome', [
        ['Profound hyperglycemia and hyperosmolality with limited ketosis characterize this syndrome.', 'What is hyperglycemic hyperosmolar syndrome?'],
        ['Neurologic signs in HHS are strongly associated with elevation of this property.', 'What is serum osmolality?'],
        ['Osmotic diuresis makes this deficit a dominant concern in HHS.', 'What is severe dehydration?'],
        ['HHS correction must be controlled to avoid rapid shifts of water into this organ.', 'What is the brain?'],
        ['Compared with DKA, this metabolic product is usually less prominent in HHS.', 'What are ketones?'],
      ]),
      category('Glucose Low', 'Ch. 69 · Hypoglycemia', [
        ['Weakness, tremors, seizures, and coma can result from a critically low level of this fuel.', 'What is glucose?'],
        ['A bedside measurement rapidly confirms this metabolic emergency.', 'What is blood glucose?'],
        ['Young animals, sepsis, insulin excess, and liver failure can all cause this.', 'What is hypoglycemia?'],
        ['The brain’s dependence on glucose explains these prominent signs.', 'What are neurologic signs?'],
        ['After dextrose corrects the value, clinicians must identify and treat this.', 'What is the underlying cause?'],
      ]),
      category('Water Balance', 'Chs. 70–71 · Diabetes Insipidus & SIADH', [
        ['Deficient ADH production or response causes this polyuric disorder.', 'What is diabetes insipidus?'],
        ['Inappropriately concentrated urine with water retention can occur in this syndrome.', 'What is SIADH?'],
        ['ADH acts mainly to conserve this substance.', 'What is water?'],
        ['Uncontrolled diabetes insipidus can lead to elevation of this electrolyte.', 'What is sodium?'],
        ['Urine concentration must be interpreted alongside hydration and this paired blood measurement.', 'What is serum osmolality or sodium?'],
      ]),
      category('Thyroid Extremes', 'Chs. 72–73 · Thyroid Storm & Myxedema Coma', [
        ['Severe decompensated hyperthyroidism is known as this crisis.', 'What is thyroid storm?'],
        ['Severe decompensated hypothyroidism is known as this crisis.', 'What is myxedema coma?'],
        ['Hyperthermia and tachycardia fit the high-metabolic state of this thyroid crisis.', 'What is thyroid storm?'],
        ['Hypothermia and bradycardia fit the low-metabolic state of this thyroid crisis.', 'What is myxedema coma?'],
        ['Both thyroid emergencies require stabilization plus treatment of this endocrine cause.', 'What is the underlying thyroid disorder?'],
      ]),
      category('Adrenal Alarm', 'Chs. 74–76 · Pheochromocytoma, Adrenal Insufficiency & Addison’s', [
        ['Deficiency of adrenal cortical hormones produces this disease.', 'What is hypoadrenocorticism?'],
        ['Hyperkalemia and hyponatremia are classic electrolyte changes in this crisis.', 'What is an Addisonian crisis?'],
        ['A catecholamine-secreting adrenal tumor is called this.', 'What is pheochromocytoma?'],
        ['Hypotension refractory to fluids in critical illness may raise concern for this adrenal problem.', 'What is relative adrenal insufficiency?'],
        ['Volume support and glucocorticoid replacement are central to treatment of this collapse syndrome.', 'What is an Addisonian crisis?'],
      ]),
    ],
    final: {
      clue: 'This diabetic emergency combines marked hyperglycemia, ketone production, and metabolic acidosis.',
      response: 'What is diabetic ketoacidosis?',
      source: 'Ch. 67 · Diabetic Ketoacidosis',
    },
  },
];

export const firstHalfGames = games;
