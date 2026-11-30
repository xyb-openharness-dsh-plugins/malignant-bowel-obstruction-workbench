import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, readSubject, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种、建档、新增恶性肠梗阻六大场景记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.equal(boot.METRIC_DEFS.length, 27)
    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.match(boot.profiles[0].name, /周淑芬/)
    assert.match(boot.profiles[1].name, /陈志远/)
    assert.ok(boot.profiles[0].primaryTumorVerbatim.includes('卵巢癌'))
    assert.ok(boot.profiles[1].mboSubtypeVerbatim.includes('SEMS'))

    const dotsKeys = boot.METRIC_DEFS.filter((m) => m.chartMode === 'dots').map((m) => m.key)
    assert.deepEqual(dotsKeys.sort(), [
      'BOWEL_TRANSIT_FLATUS_GRADE',
      'ORAL_DIET_STEP_GRADE',
      'VOMITING_DISTENSION_GRADE',
    ])

    const created = createSubject(db, {
      name: '林阿姨',
      ageYears: 64,
      reporterRole: '家属代记',
      tag: '胃癌腹膜转移 · 居家三联观察',
    })
    assert.equal(created.ok, true)

    assert.equal(addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'CRP_LEVEL_MGL', value: 24.5, unit: 'mg/L' } }).ok, true)
    assert.equal(addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'mbo_episode', title: '首次不全梗阻住院减压', startDate: '2026-11-20' } }).ok, true)
    assert.equal(addRecord(db, { kind: 'bowel_symptom', profileKey: created.profileKey, payload: { bowelTransitFlatusGrade: 2, vomitingDistensionGrade: 1, vomitingDailyCount: 1, abdominalGirthCm: 84.5 } }).ok, true)
    assert.equal(addRecord(db, { kind: 'decompression_drain', profileKey: created.profileKey, payload: { drainRoute: '鼻胃管 NG', ngPegDrainageMl: 420, drainColorVerbatim: '淡黄清亮' } }).ok, true)
    assert.equal(addRecord(db, { kind: 'triad_medication', profileKey: created.profileKey, payload: { octreotideRegimenVerbatim: '奥曲肽 0.1mg q8h', octreotideAdherencePct: 95, rescueMedDailyCount: 0 } }).ok, true)
    assert.equal(addRecord(db, { kind: 'oral_nutrition_tpn', profileKey: created.profileKey, payload: { oralDietStepGrade: 2, oralFluidIntakeMl: 350, tpnInfusionVolumeMl: 1200, bodyWeightKg: 52.3 } }).ok, true)
    assert.equal(addRecord(db, { kind: 'sems_stent', profileKey: created.profileKey, payload: { anatomicalSiteVerbatim: '乙状结肠支架段', semsStoolPassageDays: 5 } }).ok, true)
    assert.equal(addRecord(db, { kind: 'imaging_ct', profileKey: created.profileKey, payload: { examKind: '腹部增强 CT', ctBowelDilationMm: 38, findingVerbatim: '小肠扩张伴液平，未见游离气体。' } }).ok, true)
    assert.equal(addRecord(db, { kind: 'care_goal', profileKey: created.profileKey, payload: { questionVerbatim: '是否可评估换用长效缓释奥曲肽？' } }).ok, true)
    assert.equal(saveHospital(db, { profileKey: created.profileKey, name: '示范肿瘤医院', dept: '肿瘤姑息支持科 / 急诊科' }).ok, true)

    assert.equal(addRecord(db, {
      kind: 'emergency_hospitals',
      profileKey: created.profileKey,
      payload: {
        list: [
          {
            id: 'hosp-test-1',
            rank: 1,
            modalityGroup: 'surgery',
            name: '示范急诊外科中心',
            dept: '胃肠外科急诊',
            doctor: '王主任',
            phone: '010-8000-1120',
            capabilityVerified: true,
          },
        ],
      },
    }).ok, true)

    assert.equal(addRecord(db, {
      kind: 'unified_score',
      profileKey: created.profileKey,
      payload: {
        inputs: {
          date: '2026-11-30',
          abdominalPainNrs: 6,
          vomitingDailyCount: 2,
          bowelTransitFlatusGrade: 1,
          vomitingDistensionGrade: 2,
          oralDietStepGrade: 1,
          bodyTempC: 37.4,
          peritonealSignFlag: false,
          fecaloidVomitFlag: false,
          sourceMode: 'manual',
        },
        labsToSave: [
          { metricKey: 'ABDOMINAL_PAIN_NRS', value: 6, unit: '分' },
          { metricKey: 'VOMITING_DAILY_COUNT', value: 2, unit: '次/天' },
          { metricKey: 'BOWEL_TRANSIT_FLATUS_GRADE', value: 1, unit: '级' },
        ],
        bowelSymptomLog: {
          bowelTransitFlatusGrade: 1,
          vomitingDistensionGrade: 2,
          vomitingDailyCount: 2,
          abdominalPainNrs: 6,
          bodyTempC: 37.4,
          peritonealSignFlag: false,
          fecaloidVomitFlag: false,
        },
      },
    }).ok, true)

    const reread = readSubject(db, created.profileKey)
    assert.equal(reread.emergencyHospitals.length, 1)
    assert.equal(reread.emergencyHospitals[0].modalityGroup, 'surgery')
    assert.equal(reread.scoreInputs.abdominalPainNrs, 6)
    assert.ok(reread.labs.some((l) => l.metricKey === 'ABDOMINAL_PAIN_NRS' && l.value === 6))

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
