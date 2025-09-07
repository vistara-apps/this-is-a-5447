import { useState } from 'react'
import { X, User, Building, Mail, Target, FileText } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import toast from 'react-hot-toast'

export default function InvestorForm({ investor = null, variant = 'create', onClose }) {
  const { addInvestor, updateInvestor } = useData()
  const [formData, setFormData] = useState({
    name: investor?.name || '',
    email: investor?.email || '',
    firm: investor?.firm || '',
    focusAreas: investor?.focusAreas || '',
    notes: investor?.notes || ''
  })

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.firm) {
      toast.error('Please fill in required fields')
      return
    }

    try {
      if (variant === 'edit' && investor) {
        updateInvestor(investor.investorId, formData)
        toast.success('Investor updated successfully!')
      } else {
        addInvestor(formData)
        toast.success('Investor added successfully!')
      }
      onClose()
    } catch (error) {
      toast.error('Something went wrong')
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/50 flex items-center justify-center p-4">
      <div className="bg-surface rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-textPrimary">
            {variant === 'edit' ? 'Edit Investor' : 'Add New Investor'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-textSecondary hover:text-textPrimary transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-textPrimary mb-4 flex items-center">
              <User className="h-5 w-5 mr-2 text-primary" />
              Basic Information
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-textPrimary mb-2">
                  Investor Name *
                </label>
                <input
                  type="text"
                  name="name"
                  className="input"
                  placeholder="e.g., Sarah Johnson"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-textPrimary mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-textSecondary" />
                  <input
                    type="email"
                    name="email"
                    className="input pl-10"
                    placeholder="e.g., sarah@venturefund.com"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-textPrimary mb-2">
                  Firm Name *
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-textSecondary" />
                  <input
                    type="text"
                    name="firm"
                    className="input pl-10"
                    placeholder="e.g., Acme Ventures"
                    value={formData.firm}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Investment Focus */}
          <div>
            <h3 className="text-lg font-medium text-textPrimary mb-4 flex items-center">
              <Target className="h-5 w-5 mr-2 text-primary" />
              Investment Focus
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-textPrimary mb-2">
                Focus Areas
              </label>
              <input
                type="text"
                name="focusAreas"
                className="input"
                placeholder="e.g., SaaS, B2B, FinTech, Healthcare"
                value={formData.focusAreas}
                onChange={handleInputChange}
              />
              <p className="text-xs text-textSecondary mt-1">
                Separate multiple areas with commas
              </p>
            </div>
          </div>

          {/* Notes */}
          <div>
            <h3 className="text-lg font-medium text-textPrimary mb-4 flex items-center">
              <FileText className="h-5 w-5 mr-2 text-primary" />
              Additional Notes
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-textPrimary mb-2">
                Notes
              </label>
              <textarea
                name="notes"
                className="textarea min-h-[100px]"
                placeholder="Any additional information about this investor..."
                value={formData.notes}
                onChange={handleInputChange}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {variant === 'edit' ? 'Update Investor' : 'Add Investor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}