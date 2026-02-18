/**
 * This object has the naming map for all individual assessments with the section names
 * to be used for overall and individual charts
 */
export const graphSectionnMapDependency = {
    orr: {
        overall: {
            opsReadiness: { target: null, label: 'OPS READINESS' },
            engReadiness: { target: null, label: 'ENGINEERING READINESS' },
            maintenanceReadiness: { target: null, label: 'MAINTENANCE READINESS' },
            labReadiness: { target: null, label: 'LABORATORY READINESS' },
        },
        individual: {
            mocFacility: { target: null, label: 'MOC / New Facility' },
            facilityCommissioning: { target: null, label: 'FACILITY COMMISSIONING/START-UP/OPERATIONS' },
            csuReview: { target: null, label: 'CSU REVIEW CHECKLIST' },
            tankageReview: { target: null, label: 'TANKAGE REVIEW CHECKLIST' },
            processTechReview: { target: null, label: 'PROCESS TECHNOLOGY REVIEW CHECKLIST' },
            fgReview: { target: null, label: 'F&G REVIEW CHECKLIST' },
            inspectionReview: { target: null, label: 'INSPECTION REVIEW CHECKLIST' },
            controlSystemChecklist: { target: null, label: 'CONTROL SYSTEM AND APP. REVIEW CHECKLIST' },
            maintenanceIeaReview: { target: null, label: 'MAINTENANCE IEA REVIEW CHECKLIST' },
            maintenanceStaticReview: { target: null, label: 'MAINTENANCE STATIC REVIEW CHECKLIST' },
            MaintenanceRotatingReview: { target: null, label: 'MAINTENANCE ROTATING REVIEW CHECKLIST' },
            labReview: { target: null, label: 'LABORATORY REVIEW CHECKLIST' },
        }
    },
    qhsse: {
        overall: {
            systems: { target: null, label: 'Systems' },
            quality: { target: null, label: 'Quality' },
            leadership: { target: null, label: 'Leadership' },
            culture: { target: null, label: 'Culture' },
        },
        individual: {
            safetyPlan: { target: null, label: 'Safety Plan / SSSP' },
            hazardAnalysis: { target: null, label: 'Hazard Analysis' },
            training: { target: null, label: 'Training' },
            lifeCritAction: { target: null, label: 'Life Critical Action' },
            fieldCompliance: { target: null, label: 'Field Compliance' },
            compliance: { target: null, label: 'Compliance' },
            preShiftMeetings: { target: null, label: 'Pre-Shift Meetings' },
            foremanMeeting: { target: null, label: 'Foreman\'s Meeting' },
            leadershipCulture: { target: null, label: 'Leadership / Culture' },
            csa: { target: null, label: 'Craft Safety Advisors (CSA)' },
            observationProgram: { target: null, label: 'Observation Program' },
            orientation: { target: null, label: 'Orientation' },
            recognition: { target: null, label: 'Recognition / Morale Program' },
            safety: { target: null, label: 'Safety Walk / Tour' },
            cvis: { target: null, label: 'CVIS' },
        },
    },
    projectManagement: {
        overall: {
            operational: { target: null, label: 'Operational' },
            quality: { target: null, label: 'Quality' },
            humanImpact: { target: null, label: 'Human Impact' },
            procurement: { target: null, label: 'Procurement' },
        },
        individual: {
            riskManagement: { target: null, label: 'Risk Management' },
            scopeManagement: { target: null, label: 'Scope Managament' },
            timeManage: { target: null, label: 'Time Management' },
            qualityManage: { target: null, label: 'Quality Management' },
            hseManage: { target: null, label: 'HSE Management' },
            icManage: { target: null, label: 'Integration & Communications Management' },
            hr: { target: null, label: 'Human Resources' },
            pmcManage: { target: null, label: 'Procurement & Material Control Management' },
            costManage: { target: null, label: 'Cost Management' },
        }
    },
    operationalExecution: {
        overall: {
            quality: { target: null, label: 'Quality' },
            procurement: { target: null, label: 'Procurement' },
            operational: { target: null, label: 'Operational' },
            humanImpact: { target: null, label: 'Human Impact' },
        },
        individual: {
            contractorSatisf: { target: null, label: 'Contractor Satisfaction' },
            quality: { target: null, label: 'Quality' },
            pmControl: { target: null, label: 'Procurement & Material Control' },
            riskManage: { target: null, label: 'Risk Management' },
            managementReview: { target: null, label: 'Management Review' },
            incidentInvest: { target: null, label: 'Incident Investigation' },
            emergencyPlan: { target: null, label: 'Emergency Planning' },
            qhseComm: { target: null, label: 'QHSE Communication' },
            recognition: { target: null, label: 'Award & Recognition' },
            safetyExec: { target: null, label: 'Safety Execution' },

        }
    },
    dueDiligence: {
        overall: {
            strategy: { target: null, label: 'Srategy' },
            financialAndLegal: { target: null, label: 'Financial & Legal' },
            functionalSupport: { target: null, label: 'Functional Support' },
            operational: { target: null, label: 'Operational' },
        },
        individual: {
            strategicFitAndSyn: { target: null, label: 'Strategic Fit & Synergies' },
            sustainAndEnvPrac: { target: null, label: 'Sustainability & Environmental Practices' },
            contractsAndRiskMang: { target: null, label: 'Contracts & Risk Management' },
            taxAndRegMat: { target: null, label: 'Tax & Regulatory Matters' },
            intellectualProp: { target: null, label: 'Intellectual Property' },
            legalAndRegComp: { target: null, label: 'Legal & Regulatory Compliance' },
            financialDueDelig: { target: null, label: 'Financial Due Diligence' },
            techAndITSys: { target: null, label: 'Technology & IT Systems' },
            HRForce: { target: null, label: 'Human Resources & Workforce' },
            qS: { target: null, label: 'Quality & Systems' },
            hsse: { target: null, label: 'HSSE' },
            opAndBuis: { target: null, label: 'Operations & Business Model' },
            projPort: { target: null, label: 'Project Portfolio' },
            genInf: { target: null, label: 'General Information' },
        }
    },
}
