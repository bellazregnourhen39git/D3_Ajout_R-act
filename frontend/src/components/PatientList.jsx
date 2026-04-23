import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientService } from '../services/api';
import { Users, Search, Loader, AlertCircle, Heart, Calendar, User, Sex, Stethoscope } from 'lucide-react';

/**
 * Composant PatientList
 * Affiche une liste des patients au format FHIR
 * Gère l'extraction des données FHIR et affiche les patients avec leurs informations essentielles
 */
export default function PatientList() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
  }, [genderFilter]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = {};
      if (genderFilter) {
        params.gender = genderFilter;
      }

      const data = await patientService.getAll(params);
      
      // Les données sont retournées sous forme de liste ou d'objet avec 'results'
      const patientsList = Array.isArray(data) ? data : data.results || [];
      setPatients(patientsList);
    } catch (err) {
      setError('Impossible de charger les patients. Veuillez réessayer.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Extrait le nom du patient au format FHIR
   * FHIR: { name: [{ family: "Doe", given: ["John"] }] }
   */
  const getPatientName = (patient) => {
    // Si le patient a une structure FHIR avec 'name' array
    if (patient.name && Array.isArray(patient.name) && patient.name.length > 0) {
      const nameObj = patient.name[0];
      const family = nameObj.family || '';
      const given = Array.isArray(nameObj.given) ? nameObj.given.join(' ') : (nameObj.given || '');
      return `${given} ${family}`.trim();
    }
    // Fallback pour notre modèle Django simple
    return `${patient.given_name || ''} ${patient.family_name || ''}`.trim();
  };

  /**
   * Extrait le genre du patient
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

  /**
   * Extrait la date de naissance du patient
   */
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

  /**
   * Calcule l'âge du patient
   */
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
   * Filtre les patients par terme de recherche
   */
  const filteredPatients = patients.filter((patient) => {
    const name = getPatientName(patient).toLowerCase();
    return name.includes(searchTerm.toLowerCase());
  });

  /**
   * Badge de genre avec couleur
   */
  const GenderBadge = ({ gender }) => {
    const isMale = gender === 'male';
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
        isMale 
          ? 'bg-blue-100 text-blue-800' 
          : 'bg-pink-100 text-pink-800'
      }`}>
        <Sex className="w-3 h-3" />
        {getPatientGender({ gender })}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader className="w-12 h-12 text-medical-600 animate-spin mb-4" />
        <p className="text-gray-600">Chargement des patients...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Users className="w-8 h-8 text-medical-600" />
          <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
        </div>
        <p className="text-gray-600">Gestion et suivi des dossiers patients</p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un patient (nom)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-600 focus:border-transparent outline-none transition"
            />
          </div>

          {/* Gender Filter */}
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-medical-600 focus:border-transparent outline-none transition"
          >
            <option value="">Tous les genres</option>
            <option value="male">Hommes</option>
            <option value="female">Femmes</option>
            <option value="other">Autre</option>
          </select>
        </div>

        {/* Results Counter */}
        <p className="text-sm text-gray-600">
          {filteredPatients.length} patient{filteredPatients.length !== 1 ? 's' : ''} trouvé{filteredPatients.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Patients Grid */}
      {filteredPatients.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPatients.map((patient) => (
            <div
              key={patient.id || patient.identifier}
              onClick={() => navigate(`/patients/${patient.id || patient.identifier}`)}
              className="bg-white rounded-lg shadow hover:shadow-lg transition cursor-pointer border border-gray-200 overflow-hidden hover:border-medical-600"
            >
              {/* Card Header with Patient Avatar */}
              <div className="bg-gradient-to-r from-medical-600 to-medical-700 p-4 text-white">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{getPatientName(patient)}</h3>
                    <p className="text-medical-100 text-sm">ID: {patient.id}</p>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 space-y-3">
                {/* Gender Badge */}
                <div>
                  <GenderBadge gender={patient.gender} />
                </div>

                {/* Patient Info */}
                <div className="space-y-2 text-sm">
                  {/* Birth Date */}
                  <div className="flex items-center gap-2 text-gray-700">
                    <Calendar className="w-4 h-4 text-medical-600" />
                    <span className="font-medium">Date de naissance:</span>
                    <span className="text-gray-600">{getPatientBirthDate(patient)}</span>
                  </div>

                  {/* Age */}
                  <div className="flex items-center gap-2 text-gray-700">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span className="font-medium">Âge:</span>
                    <span className="text-gray-600">{calculateAge(patient)} ans</span>
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-2 text-gray-700">
                    <Stethoscope className="w-4 h-4 text-green-600" />
                    <span className="font-medium">Statut:</span>
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">Actif</span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
                <button className="text-medical-600 hover:text-medical-700 text-sm font-semibold">
                  Voir les détails →
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">Aucun patient ne correspond à votre recherche.</p>
        </div>
      )}
    </div>
  );
}
