'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, RotateCcw, BarChart3, Loader, BookOpen, Globe, DollarSign, GraduationCap, User } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const Card = ({ children, className = "" }) => (
  <div className={`bg-white shadow-lg rounded-lg p-6 ${className}`}>{children}</div>
);

const CardHeader = ({ children }) => (
  <div className="border-b border-gray-200 pb-4 mb-6">{children}</div>
);

const CardTitle = ({ children, Icon }) => (
  <div className="flex items-center gap-3">
    {Icon && <Icon className="h-6 w-6 text-blue-600" />}
    <h2 className="text-2xl font-bold text-gray-800">{children}</h2>
  </div>
);

const CardContent = ({ children, className = "" }) => (
  <div className={className}>{children}</div>
);

const Input = ({ name, placeholder, value, onChange, type = "text", min, icon: Icon }) => (
  <div className="relative">
    {Icon && (
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
        <Icon className="h-5 w-5" />
      </div>
    )}
    <input
      type={type}
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      min={min}
      className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all ${Icon ? 'pl-11' : 'pl-4'}`}
    />
  </div>
);

const Button = ({ onClick, children, variant = "default", className = "", disabled, icon: Icon }) => {
  const baseStyles = "flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-200";
  const variants = {
    default: "bg-blue-600 hover:bg-blue-700 text-white disabled:bg-blue-300",
    destructive: "bg-red-500 hover:bg-red-600 text-white disabled:bg-red-300",
    outline: "border border-gray-300 hover:bg-gray-50 text-gray-700"
  };

  return (
    <button
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled}
    >
      {Icon && <Icon className="h-5 w-5" />}
      {children}
    </button>
  );
};

const Textarea = ({ placeholder, value, onChange, className = "" }) => (
  <textarea
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className={`w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all resize-none ${className}`}
  />
);

const Alert = ({ children, variant = "default" }) => (
  <div className={`p-4 rounded-lg ${variant === "destructive" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>
    {children}
  </div>
);

const Spinner = () => (
  <Loader className="animate-spin h-5 w-5" />
);

const ResponseBubble = ({ children }) => <div className="bg-blue-50 rounded-lg p-6 text-gray-800 break-words"><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{img:()=>null,ul:({children})=><ul className="list-disc pl-6">{children}</ul>,ol:({children})=><ol className="list-decimal pl-6">{children}</ol>,h3:({children})=><h3 className="font-bold mt-4">{children}</h3>,p:({children})=><p className="mb-3">{children}</p>}}>{String(children ?? "")}</ReactMarkdown></div>;
const API = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';
async function post(path, body) {
  const res = await fetch(`${API}${path}`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export default function StudentLoanCounselor({extra = {}}) {
  const [userDetails, setUserDetails] = useState({
    userId: '',
    name: '',
    originCountry: '',
    destinationCountry: '',
    loanAmount: '',
    courseOfStudy: ''
  });

  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [messages, setMessages] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  useEffect(() => { let id = localStorage.getItem('loan-session'); if (!id) { id = uuidv4(); localStorage.setItem('loan-session',id); } setUserDetails(p=>({...p,userId:id})); }, []);
  const [summary, setSummary] = useState('');
  const [sentimentAnalysis, setSentimentAnalysis] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };


  const handleReport = async () => {
    setLoading(true); setError('');
    try { const data = await post('/user-report',{userId:userDetails.userId}); setSummary(data.user_summary || ''); setSentimentAnalysis(data.sentiment_analysis || ''); }
    catch(e) {setError(e.message);} finally {setLoading(false);}
  };
  const startRecording = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) {setError('Voice input is unavailable in this browser. Try Chrome or Edge.'); return;}
    const r = new Speech(); recognitionRef.current=r; r.lang='en-IN';
    r.onresult=e=>setMessage(e.results[0][0].transcript);
    r.onerror=e=>setError('Speech recognition: '+e.error);
    r.onend=()=>setIsRecording(false);
    try {r.start();setIsRecording(true);} catch(e){setError(e.message);}
  };
  const stopRecording = () => recognitionRef.current?.stop();
  const sendMessage = async () => {
    if (!message.trim() || !userDetails.userId) return;
    setLoading(true); setError('');
    try {
      const data = await post('/chat',{userId:userDetails.userId,message,student_details:{name:userDetails.name,origin_country:userDetails.originCountry,destination_country:userDetails.destinationCountry,loan_amount_needed:userDetails.loanAmount,course_of_study:userDetails.courseOfStudy,currency:'USD',...extra}});
      setMessages(prev=>[...prev,{role:'You',text:message},{role:'Counselor',text:data.response.response}]);
      setSuggestions(data.response.query_recommendation || []); setMessage('');
    } catch(e){setError(e.message);} finally{setLoading(false);}
  };
  const resetChat = async () => {
    setLoading(true);setError('');
    try {await post('/reset',{userId:userDetails.userId});setMessages([]);setSuggestions([]);setMessage('');setSummary('');setSentimentAnalysis('');window.speechSynthesis?.cancel();}
    catch(e){setError(e.message);} finally{setLoading(false);}
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-gray-800 mb-4">
            🎓 Student Loan Counselor AI
          </h1>
          <p className="text-gray-600 text-lg">
            Educational information only. Lender data is historical and unverified.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle Icon={User}>Profile Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Input
                  name="name"
                  placeholder="Full Name"
                  value={userDetails.name}
                  onChange={handleInputChange}
                  icon={User}
                />
                <Input
                  name="originCountry"
                  placeholder="Home Country"
                  value={userDetails.originCountry}
                  onChange={handleInputChange}
                  icon={Globe}
                />
                <Input
                  name="destinationCountry"
                  placeholder="Study Destination"
                  value={userDetails.destinationCountry}
                  onChange={handleInputChange}
                  icon={Globe}
                />
                <Input
                  type="number"
                  name="loanAmount"
                  placeholder="Loan Amount ($)"
                  value={userDetails.loanAmount}
                  onChange={handleInputChange}
                  min="0"
                  icon={DollarSign}
                />
                <Input
                  name="courseOfStudy"
                  placeholder="Program of Study"
                  value={userDetails.courseOfStudy}
                  onChange={handleInputChange}
                  icon={GraduationCap}
                />
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle Icon={BookOpen}>Chat Assistant</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <p className="font-medium">{error}</p>
                  </Alert>
                )}

                <Button
                  onClick={isRecording ? stopRecording : startRecording}
                  variant={isRecording ? "destructive" : "default"}
                  className="w-full"
                  icon={Mic}
                >
                  {isRecording ? 'Stop Recording' : 'Start Voice Input'}
                </Button>

                <Textarea
                  placeholder="Type your question about student loans..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="min-h-32 text-black"
                />

                <Button 
                  onClick={sendMessage}
                  disabled={loading}
                  className="w-full"
                  icon={Send}
                >
                  {loading ? <Spinner /> : 'Send Message'}
                </Button>

                {messages.map((m,i)=><div key={i}><p className="font-bold text-gray-800">{m.role}</p><ResponseBubble>{m.text}</ResponseBubble>{m.role==='Counselor' && <button className="text-blue-700" onClick={()=>{window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(m.text));}}>Read aloud</button>}</div>)}
                {suggestions.map(q=><button key={q} className="block text-blue-700 text-left" onClick={()=>setMessage(q)}>{q}</button>)}

                <div className="flex gap-4">
                  <Button
                    disabled={loading || !userDetails.userId} onClick={resetChat}
                    variant="outline"
                    className="w-full"
                    icon={RotateCcw}
                  >
                    Reset Chat
                  </Button>
                  <Button
                    disabled={loading || !userDetails.userId} onClick={handleReport}
                    variant="outline"
                    className="w-full"
                    icon={BarChart3}
                  >
                    View Report
                  </Button>
                </div>

                {(sentimentAnalysis || summary) && (
                  <div className="space-y-6">
                    {sentimentAnalysis && (
                      <ResponseBubble>{sentimentAnalysis}</ResponseBubble>
                    )}
                    {summary && (
                      <div className="flex flex-col gap-4">
                        <h2 className="text-2xl font-bold text-gray-800">Summary</h2>
                        <ResponseBubble>{summary}</ResponseBubble>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}