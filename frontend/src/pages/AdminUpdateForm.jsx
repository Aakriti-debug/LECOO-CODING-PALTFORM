// AdminUpdateForm.jsx - Modified version
import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router';
import axiosClient from '../utils/axiosClient';

const AdminUpdateForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    difficulty: 'Easy',
    tags: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Agar location.state se data aa raha hai (list se click kiya toh)
    if (location.state?.problem) {
      const problem = location.state.problem;
      setFormData({
        title: problem.title || '',
        description: problem.description || '',
        difficulty: problem.difficulty || 'Easy',
        tags: Array.isArray(problem.tags) ? problem.tags.join(', ') : problem.tags || ''
      });
      setLoading(false);
    } else {
      // Nahi toh fetch karo (agar direct URL se aaye)
      fetchAllProblemsAndFind();
    }
  }, [id, location.state]);

  // Alternative: Saare problems fetch karo aur filter karo
  const fetchAllProblemsAndFind = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get('/problem/getAllProblem');
      const problem = data.find(p => p._id === id);
      
      if (!problem) {
        setError('Problem not found');
        return;
      }

      setFormData({
        title: problem.title || '',
        description: problem.description || '',
        difficulty: problem.difficulty || 'Easy',
        tags: Array.isArray(problem.tags) ? problem.tags.join(', ') : problem.tags || ''
      });
    } catch (err) {
      setError('Failed to load problem data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const submitData = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      };

      // Agar update endpoint nahi hai toh DELETE + CREATE ka alternative sochna padega
      // Ya phir backend mein update endpoint add karna hi hoga
      const response = await axiosClient.put(`/problem/updateProblem/${id}`, submitData);
      
      if (response.data.success || response.status === 200) {
        alert('Problem updated successfully!');
        navigate('/admin/update');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update problem');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading problem data...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Update Problem</h1>
      
      {error && (
        <div className="alert alert-error mb-4 text-red-600 bg-red-100 p-3 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label font-semibold">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="input input-bordered w-full p-2 border rounded"
            required
          />
        </div>

        <div>
          <label className="label font-semibold">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="textarea textarea-bordered w-full h-32 p-2 border rounded"
            required
          />
        </div>

        <div>
          <label className="label font-semibold">Difficulty</label>
          <select
            name="difficulty"
            value={formData.difficulty}
            onChange={handleChange}
            className="select select-bordered w-full p-2 border rounded"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        <div>
          <label className="label font-semibold">
            Tags (comma separated)
          </label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="e.g., Array, String, DP"
            className="input input-bordered w-full p-2 border rounded"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary bg-blue-500 text-white px-4 py-2 rounded"
          >
            {submitting ? 'Updating...' : 'Update Problem'}
          </button>
          
          <button
            type="button"
            onClick={() => navigate('/admin/update')}
            className="btn btn-ghost px-4 py-2 border rounded"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminUpdateForm;