'use client';

import React, { useState, useEffect } from 'react';
import { Database, User, Volunteer } from '@/lib/db';
import { Auth } from '@/lib/auth';
import Layout from '@/app/layout';
import { Button, Input, Select } from '@/components/Primitives';

export default function Authentication() {
  const [tab, setTab] = useState<'login' | 'otp' | 'register'>('login');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regGender, setRegGender] = useState('Male');
  const [regDob, setRegDob] = useState('1998-01-01');
  const [regAddress, setRegAddress] = useState('');
  const [regSkills, setRegSkills] = useState('');
  const [regAvailability, setRegAvailability] = useState('Weekends');
  const [regEmergency, setRegEmergency] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const activeTab = urlParams.get('tab');
      if (activeTab === 'register') setTab('register');
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const users = Database.getUsers();
    const match = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!match) {
      alert('Email not found. Try one of the test credentials below.');
      return;
    }

    Auth.setSessionUser(match);
    window.location.href = match.role === 'admin' ? '/admin' : '/dashboard';
  };

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      alert('Please input a valid phone number.');
      return;
    }
    setOtpSent(true);
    alert('OTP code dispatched. Use default test code 4934.');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode !== '4934') {
      alert('Invalid verification code. Use default code 4934.');
      return;
    }

    const users = Database.getUsers();
    const cleanPhone = phone.replace(/\D/g,'');
    const match = users.find(u => u.phone && u.phone.replace(/\D/g,'') === cleanPhone);

    if (!match) {
      alert('Phone verification completed. No profile matches found, please register.');
      setRegPhone(phone);
      setTab('register');
      return;
    }

    Auth.setSessionUser(match);
    window.location.href = match.role === 'admin' ? '/admin' : '/dashboard';
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail) {
      alert('Name and Email are required.');
      return;
    }

    const currentUsers = Database.getUsers();
    const exists = currentUsers.find(u => u.email.toLowerCase() === regEmail.toLowerCase());
    if (exists) {
      alert('Email already registered.');
      return;
    }

    const newUserId = `usr-${Date.now()}`;
    const newUser: User = {
      id: newUserId,
      name: regName,
      email: regEmail,
      role: 'volunteer',
      phone: regPhone,
      created_at: new Date().toISOString()
    };

    const newVolId = `vol-${Date.now()}`;
    const newVolunteer: Volunteer = {
      id: newVolId,
      user_id: newUserId,
      skills: regSkills.split(',').map(s => s.trim()).filter(s => s.length > 0),
      availability: regAvailability,
      address: regAddress,
      gender: regGender,
      dob: regDob,
      emergency_contact: regEmergency,
      hours_completed: 0,
      badge: 'Bronze'
    };

    Database.saveUsers([...currentUsers, newUser]);
    Database.saveVolunteers([...Database.getVolunteers(), newVolunteer]);

    Auth.setSessionUser(newUser);
    window.location.href = '/dashboard';
  };

  const quickLogin = (testEmail: string) => {
    const users = Database.getUsers();
    const match = users.find(u => u.email === testEmail);
    if (match) {
      Auth.setSessionUser(match);
      window.location.href = match.role === 'admin' ? '/admin' : '/dashboard';
    }
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto px-6 py-24">
        <div className="border border-stone-200 bg-white p-8">
          <div className="flex border-b border-stone-200 mb-8">
            <button 
              className={`flex-1 pb-4 text-xs font-semibold tracking-wider uppercase transition-all ${tab === 'login' || tab === 'otp' ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-400'}`}
              onClick={() => setTab('login')}
            >
              Sign In
            </button>
            <button 
              className={`flex-1 pb-4 text-xs font-semibold tracking-wider uppercase transition-all ${tab === 'register' ? 'border-b-2 border-stone-900 text-stone-900' : 'text-stone-400'}`}
              onClick={() => setTab('register')}
            >
              Register
            </button>
          </div>

          {tab === 'login' && (
            <div className="space-y-6">
              <form onSubmit={handleLogin} className="space-y-6">
                <Input 
                  label="Email Address" 
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sarah@ngo.org"
                />
                <Input 
                  label="Password" 
                  type="password"
                  placeholder="••••••••"
                />
                <Button type="submit" className="w-full py-3">
                  Access Platform
                </Button>
              </form>
              <div className="text-center pt-2">
                <button 
                  onClick={() => setTab('otp')}
                  className="text-[10px] text-orange-600 hover:text-orange-700 uppercase tracking-wider font-bold"
                >
                  Or login using Phone & OTP
                </button>
              </div>
            </div>
          )}

          {tab === 'otp' && (
            <div className="space-y-6">
              {!otpSent ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-6">
                  <Input 
                    label="Phone Number" 
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 019-2831"
                  />
                  <Button type="submit" className="w-full py-3">
                    Send Verification Code
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-6">
                  <span className="text-[10px] text-stone-400 font-semibold block">Sent to {phone}</span>
                  <Input 
                    label="Input 4-Digit OTP" 
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="e.g. 4934"
                  />
                  <Button type="submit" className="w-full py-3">
                    Verify Code
                  </Button>
                </form>
              )}
              <div className="text-center pt-2">
                <button 
                  onClick={() => { setTab('login'); setOtpSent(false); }}
                  className="text-[10px] text-stone-400 hover:text-stone-900 uppercase tracking-wider font-bold"
                >
                  Return to email login
                </button>
              </div>
            </div>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <Input 
                label="Full Name" 
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Marcus Vance"
              />
              <Input 
                label="Email Address" 
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="marcus@dev.com"
              />
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Phone Number" 
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="+1 (555) 012-3456"
                />
                <Select 
                  label="Gender"
                  options={[
                    { label: 'Male', value: 'Male' },
                    { label: 'Female', value: 'Female' },
                    { label: 'Non-Binary', value: 'Non-Binary' }
                  ]}
                  value={regGender}
                  onChange={(e) => setRegGender(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Date of Birth" 
                  type="date"
                  value={regDob}
                  onChange={(e) => setRegDob(e.target.value)}
                />
                <Select 
                  label="Availability"
                  options={[
                    { label: 'Weekends', value: 'Weekends' },
                    { label: 'Weekdays', value: 'Weekdays' },
                    { label: 'Flexible', value: 'Flexible' }
                  ]}
                  value={regAvailability}
                  onChange={(e) => setRegAvailability(e.target.value)}
                />
              </div>
              <Input 
                label="Mailing Address" 
                value={regAddress}
                onChange={(e) => setRegAddress(e.target.value)}
                placeholder="123 Civic Ave, SF, CA"
              />
              <Input 
                label="Skills (Comma Separated)" 
                value={regSkills}
                onChange={(e) => setRegSkills(e.target.value)}
                placeholder="Photography, Event Planning, First Aid"
              />
              <Input 
                label="Emergency Contact Info" 
                value={regEmergency}
                onChange={(e) => setRegEmergency(e.target.value)}
                placeholder="Jane Vance (+1 555-987-6543)"
              />
              <Button type="submit" className="w-full py-3 mt-6">
                Complete Registration
              </Button>
            </form>
          )}

          <div className="border-t border-stone-200 mt-8 pt-8">
            <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400 block mb-3 text-center">Standard Demo Accounts</span>
            <div className="space-y-2">
              <button 
                onClick={() => quickLogin('sarah@ngo.org')}
                className="w-full text-left px-3 py-2 border border-stone-100 hover:border-stone-900 text-xs text-stone-600 transition-colors flex justify-between font-mono rounded-[2px]"
              >
                <span>Sarah (Admin)</span>
                <span>sarah@ngo.org</span>
              </button>
              <button 
                onClick={() => quickLogin('marcus@dev.com')}
                className="w-full text-left px-3 py-2 border border-stone-100 hover:border-stone-900 text-xs text-stone-600 transition-colors flex justify-between font-mono rounded-[2px]"
              >
                <span>Marcus (Volunteer)</span>
                <span>marcus@dev.com</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
