import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { patientService } from '../services/api';
import { ArrowLeft, Loader, AlertCircle, Thermometer, Heart, Activity, Weight, Ruler, TrendingUp, Calendar } from 'lucide-react';

/**
 * Composant PatientDetails
 * Affiche les détails d'un patient et ses observations FHIR
 */
export default function PatientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [observations, setObservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPatientData();
  }, [id]);

  const fetchPatientData = async () => {
    try {
      setLoading(true);
      setError('');

      const [patientData, observationsData] = await Promise.all([
        patientService.getById(id),
        patientService.getObservations(id)
      ]);

      setPatient(patientData);
      setObservations(Array.isArray(observationsData) ? observationsData : observationsData.results || []);
    } catch (err) {
      setError('Impossible de charger les informations du patient.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Extrait le nom du patient au format FHIR
   */
  const getPatientName = (patient) => {
    if (patient.name && Array.isArray(patient.name) && patient.name.length > 0) {
      const nameObj = patient.name[0];
      const family = nameObj.family || '';
      const given = Array.isArray(nameObj.given) ? nameObj.given.join(' ') : (nameObj.given || '');
      return `${given} ${family}`.trim();
    }
    return `${patient.given_name || ''} ${patient.family_name || ''}`.trim();
  };

  /**
   * Extrait les informations du patient
   */
  const getPatientGender = (patient) => {
    if (patient.gender) {
      const genderMap = {
        'male': 'Homme',
        'female': 'Femme',
        'other': 'Autre',
        'unknown': 'Non spécifié'
      };
      return genderMap[patient.gender] || patient.gender;
    }
    return 'Non spécifié';
  };

  const getPatientBirthDate = (patient) => {
    const birthDate = patient.birthDate || patient.birth_date;
    if (birthDate) {
      return new Date(birthDate).toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    return 'Non renseignée';
  };

  const calculateAge = (patient) => {
    const birthDate = patient.birthDate || patient.birth_date;
    if (!birthDate) return 'N/A';
    
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  /**
   * Retourne l'icône appropriée pour le type d'observation
   */
  const getObservationIcon = (obsType) => {
    const iconMap = {
      'temperature': <Thermometer className="w-5 h-5" />,
      'blood-pressure': <Heart className="w-5 h-5" />,
      'heart-rate': <Activity className="w-5 h-5" />,
      'weight': <Weight className="w-5 h-5" />,
      'height': <Ruler className="w-5 h-5" />,
    };
    return iconMap[obsType] || <TrendingUp className="w-5 h-5" />;
  };

  /**
   * Retourne la couleur et le label du type d'observation
   */
  const getObservationTypeInfo = (obsType) => {
    const obsInfo = {
      'temperature': { label: 'Température', color: 'bg-red-100 text-red-800', unit: '°C' },
      'blood-pressure': { label: 'Tension artérielle', color: 'bg-purple-100 text-purple-800', unit: 'mmHg' },
      'heart-rate': { label: 'Fréquence cardiaque', color: 'bg-pink-100 text-pink-800', unit: 'bpm' },
      'weight': { label: 'Poids', color: 'bg-blue-100 text-blue-800', unit: 'kg' },
      'height': { label: 'Taille', color: 'bg-green-100 text-green-800', unit: 'cm' },
    };
    return obsInfo[obsType] || { label: obsType, color: 'bg-gray-100 text-gray-800', unit: '' };
  };

  /**
   * Formate la date
   */
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader className="w-12 h-12 text-medical-600 animate-spin mb-4" />
        <p className="text-gray-600">Chargement des informations du patient...</p>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <AlertCircle className="w-12 h-12 text-red-600 mb-4" />
        <p className="text-gray-600">Patient non trouvé.</p>
        <button
          onClick={() => navigate('/')}
          className="mt-4 text-medical-600 hover:text-medical-700 font-semibold"
        >
          Retour à la liste
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-medical-600 hover:text-medical-700 font-semibold"
      >
        <ArrowLeft className="w-5 h-5" />
        Retour aux patients
      </button>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Patient Header Card */}
      <div className="bg-gradient-to-r from-medical-600 to-medical-700 rounded-lg shadow-lg p-8 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">{getPatientName(patient)}</h1>
            <p className="text-medical-100 mb-4">ID Patient: {patient.id}</p>
            <div className="flex flex-wrap gap-4">
              <div>
                <p className="text-medical-100 text-sm">Genre</p>
                <p className="text-lg font-semibold">{getPatientGender(patient)}</p>
              </div>
              <div>
                <p className="text-medical-100 text-sm">Date de naissance</p>
                <p className="text-lg font-semibold">{getPatientBirthDate(patient)}</p>
              </div>
              <div>
                <p className="text-medical-100 text-sm">Âge</p>
                <p className="text-lg font-semibold">{calculateAge(patient)} ans</p>
              </div>
            </div>
          </div>
          <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <Heart className="w-10 h-10" />
          </div>
        </div>
      </div>

      {/* Patient Information Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Informations de contact</h2>
          <div className="space-y-3 text-gray-600">
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-medium">À compléter</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Téléphone</p>
              <p className="font-medium">À compléter</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Adresse</p>
              <p className="font-medium">À compléter</p>
            </div>
          </div>
        </div>

        {/* Insurance Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Assurance</h2>
          <div className="space-y-3 text-gray-600">
            <div>
              <p className="text-sm text-gray-500">Numéro de sécu</p>
              <p className="font-medium">À compléter</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Assureur</p>
              <p className="font-medium">À compléter</p>
            </div>
          </div>
        </div>
      </div>

      {/* Observations Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6 text-medical-600" />
          <h2 className="text-2xl font-bold text-gray-900">Observations médicales</h2>
        </div>

        {observations.length > 0 ? (
          <div className="space-y-4">
            {observations.map((obs, index) => {
              const obsInfo = getObservationTypeInfo(obs.observation_type);
              return (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-medical-600 transition">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg ${obsInfo.color}`}>
                      {getObservationIcon(obs.observation_type)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{obsInfo.label}</p>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(obs.effective_date)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-medical-600">
                      {parseFloat(obs.value).toFixed(1)}
                    </p>
                    <p className="text-sm text-gray-600">{obs.unit || obsInfo.unit}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">Aucune observation médicale disponible.</p>
          </div>
        )}
      </div>
    </div>
  );
}
