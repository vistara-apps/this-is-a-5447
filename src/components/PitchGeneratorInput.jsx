import { useState } from 'react'
import { X, Sparkles, User, Building, Target, MessageSquare } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import OpenAI from 'openai'
import toast from 'react-hot-toast'

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || 'demo-key',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
})

export default function PitchGeneratorInput({ variant = 'full', onClose }) {
  const { investors, addInvestor, addPitch } = useData()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    investorName: '',
    investorEmail: '',
    firm: '',
    focusAreas: '',
    companyName: '',
    industry: '',
    talkingPoints: '',
    pitchType: 'email'
  })
  const [generatedPitch, setGeneratedPitch] = useState(null)

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const generatePitch = async () => {
    if (!formData.investorName || !formData.firm || !formData.companyName) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    
    try {
      // Create a prompt for the AI
      const prompt = `Write a compelling investor pitch email for the following:

Investor: ${formData.investorName} at ${formData.firm}
Investor Focus: ${formData.focusAreas}
Company: ${formData.companyName}
Industry: ${formData.industry}
Key Points: ${formData.talkingPoints}

Please create:
1. A compelling subject line
2. A personalized email that:
   - References the investor's background/focus areas
   - Clearly explains the business opportunity
   - Includes specific talking points
   - Has a clear call to action
   - Is professional but engaging
   - Is around 200-300 words

Format the response as:
SUBJECT: [subject line]

[email body]`

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [
          {
            role: "system",
            content: "You are an expert at writing compelling investor pitch emails that get responses. Create personalized, professional emails that highlight key business opportunities while being concise and actionable."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 800,
        temperature: 0.7
      })

      const generatedContent = response.choices[0].message.content
      const [subjectLine, ...bodyParts] = generatedContent.split('\n')
      const subject = subjectLine.replace('SUBJECT: ', '')
      const body = bodyParts.join('\n').trim()

      setGeneratedPitch({
        subject,
        body,
        investorData: {
          name: formData.investorName,
          email: formData.investorEmail,
          firm: formData.firm,
          focusAreas: formData.focusAreas
        }
      })

    } catch (error) {
      console.error('Error generating pitch:', error)
      // Fallback to demo content if API fails
      const demoSubject = `Introducing ${formData.companyName} - ${formData.industry} Opportunity`
      const demoBody = `Hi ${formData.investorName},

I hope this email finds you well. I'm reaching out because I noticed ${formData.firm}'s focus on ${formData.focusAreas}, which aligns perfectly with what we're building at ${formData.companyName}.

We're revolutionizing the ${formData.industry} space with our innovative platform. ${formData.talkingPoints}

Our traction has been impressive, and we're now raising our Series A to accelerate growth. I'd love to share more details about our vision and how ${formData.firm} could be part of our journey.

Would you be available for a brief call next week to discuss this opportunity?

Best regards,
[Your Name]
Founder & CEO, ${formData.companyName}`

      setGeneratedPitch({
        subject: demoSubject,
        body: demoBody,
        investorData: {
          name: formData.investorName,
          email: formData.investorEmail,
          firm: formData.firm,
          focusAreas: formData.focusAreas
        }
      })
      
      toast.error('Using demo content - Add OpenAI API key for AI generation')
    } finally {
      setLoading(false)
    }
  }

  const savePitch = () => {
    if (!generatedPitch) return

    // First, ensure the investor exists
    let investor = investors.find(inv => 
      inv.name === generatedPitch.investorData.name && 
      inv.firm === generatedPitch.investorData.firm
    )

    if (!investor) {
      investor = addInvestor(generatedPitch.investorData)
    }

    // Then save the pitch
    const pitch = addPitch({
      investorId: investor.investorId,
      subject: generatedPitch.subject,
      body: generatedPitch.body
    })

    toast.success('Pitch saved successfully!')
    onClose()
  }

  if (variant === 'compact') {
    return (
      <div className="card">
        <div className="flex items-center space-x-3 mb-4">
          <Sparkles className="h-6 w-6 text-primary" />
          <h3 className="text-lg font-semibold text-textPrimary">Quick Pitch Generator</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            name="investorName"
            className="input"
            placeholder="Investor Name"
            value={formData.investorName}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="firm"
            className="input"
            placeholder="Firm Name"
            value={formData.firm}
            onChange={handleInputChange}
          />
        </div>
        <button
          onClick={generatePitch}
          disabled={loading}
          className="mt-4 btn-primary w-full"
        >
          {loading ? 'Generating...' : 'Generate Pitch'}
        </button>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900/50 flex items-center justify-center p-4">
      <div className="bg-surface rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Sparkles className="h-6 w-6 text-primary" />
            <h2 className="text-xl font-semibold text-textPrimary">
              Generate AI-Powered Pitch
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-textSecondary hover:text-textPrimary transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {!generatedPitch ? (
            <div className="space-y-6">
              {/* Investor Information */}
              <div>
                <h3 className="text-lg font-medium text-textPrimary mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2 text-primary" />
                  Investor Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-textPrimary mb-2">
                      Investor Name *
                    </label>
                    <input
                      type="text"
                      name="investorName"
                      className="input"
                      placeholder="e.g., Sarah Johnson"
                      value={formData.investorName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-textPrimary mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="investorEmail"
                      className="input"
                      placeholder="e.g., sarah@venturefund.com"
                      value={formData.investorEmail}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-textPrimary mb-2">
                      Firm Name *
                    </label>
                    <input
                      type="text"
                      name="firm"
                      className="input"
                      placeholder="e.g., Acme Ventures"
                      value={formData.firm}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-textPrimary mb-2">
                      Focus Areas
                    </label>
                    <input
                      type="text"
                      name="focusAreas"
                      className="input"
                      placeholder="e.g., SaaS, B2B, FinTech"
                      value={formData.focusAreas}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              {/* Company Information */}
              <div>
                <h3 className="text-lg font-medium text-textPrimary mb-4 flex items-center">
                  <Building className="h-5 w-5 mr-2 text-primary" />
                  Your Company
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-textPrimary mb-2">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      className="input"
                      placeholder="e.g., TechStartup Inc."
                      value={formData.companyName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-textPrimary mb-2">
                      Industry
                    </label>
                    <input
                      type="text"
                      name="industry"
                      className="input"
                      placeholder="e.g., E-commerce, Healthcare, AI"
                      value={formData.industry}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              {/* Pitch Customization */}
              <div>
                <h3 className="text-lg font-medium text-textPrimary mb-4 flex items-center">
                  <Target className="h-5 w-5 mr-2 text-primary" />
                  Key Talking Points
                </h3>
                <div>
                  <label className="block text-sm font-medium text-textPrimary mb-2">
                    What should we highlight about your company?
                  </label>
                  <textarea
                    name="talkingPoints"
                    className="textarea min-h-[100px]"
                    placeholder="e.g., We've grown 300% YoY, have 50+ enterprise clients, raised $2M previously, strong team with domain expertise..."
                    value={formData.talkingPoints}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-4 pt-6">
                <button
                  onClick={onClose}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={generatePitch}
                  disabled={loading || !formData.investorName || !formData.firm || !formData.companyName}
                  className="btn-primary flex items-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" />
                      Generate Pitch
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-textPrimary mb-4 flex items-center">
                  <MessageSquare className="h-5 w-5 mr-2 text-primary" />
                  Generated Pitch
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-textPrimary mb-2">
                      Subject Line
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={generatedPitch.subject}
                      onChange={(e) => setGeneratedPitch(prev => ({
                        ...prev,
                        subject: e.target.value
                      }))}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-textPrimary mb-2">
                      Email Body
                    </label>
                    <textarea
                      className="textarea min-h-[300px]"
                      value={generatedPitch.body}
                      onChange={(e) => setGeneratedPitch(prev => ({
                        ...prev,
                        body: e.target.value
                      }))}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-6">
                <button
                  onClick={() => setGeneratedPitch(null)}
                  className="btn-secondary"
                >
                  ← Back to Edit
                </button>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={onClose}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={savePitch}
                    className="btn-primary"
                  >
                    Save Pitch
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}