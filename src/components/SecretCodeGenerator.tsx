import React, { useState } from 'react';
import { Lock, Unlock, RotateCcw, Copy, CheckCircle } from 'lucide-react';

interface CipherResult {
  text: string;
  shift: number;
  operation: 'encode' | 'decode';
}

const SecretCodeGenerator: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [shiftValue, setShiftValue] = useState(3);
  const [result, setResult] = useState<CipherResult | null>(null);
  const [operation, setOperation] = useState<'encode' | 'decode'>('encode');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  // Caesar cipher encoding function
  const encodeMessage = (message: string, shift: number): string => {
    return message
      .split('')
      .map(char => {
        if (char.match(/[a-zA-Z]/)) {
          const isUpperCase = char === char.toUpperCase();
          const charCode = char.toLowerCase().charCodeAt(0);
          const shiftedCode = ((charCode - 97 + shift) % 26 + 26) % 26 + 97;
          const shiftedChar = String.fromCharCode(shiftedCode);
          return isUpperCase ? shiftedChar.toUpperCase() : shiftedChar;
        }
        return char; // Keep non-letter characters unchanged
      })
      .join('');
  };

  // Caesar cipher decoding function
  const decodeMessage = (message: string, shift: number): string => {
    return encodeMessage(message, -shift);
  };

  // Handle cipher operation
  const handleCipher = () => {
    if (!inputText.trim()) {
      setError('Please enter a message to process');
      return;
    }

    if (shiftValue < 1 || shiftValue > 25) {
      setError('Shift value must be between 1 and 25');
      return;
    }

    setError('');
    const processedText = operation === 'encode' 
      ? encodeMessage(inputText, shiftValue)
      : decodeMessage(inputText, shiftValue);

    setResult({
      text: processedText,
      shift: shiftValue,
      operation
    });
  };

  // Copy result to clipboard
  const copyToClipboard = async () => {
    if (result) {
      try {
        await navigator.clipboard.writeText(result.text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    }
  };

  // Clear all inputs and results
  const clearAll = () => {
    setInputText('');
    setResult(null);
    setError('');
    setCopied(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Lock className="text-indigo-600" size={32} />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Secret Code Generator
          </h1>
        </div>
        <p className="text-gray-600 text-lg">
          Encode and decode messages using the classic Caesar cipher
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
            Input Message
          </h2>

          {/* Operation Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Choose Operation
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => setOperation('encode')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  operation === 'encode'
                    ? 'bg-indigo-600 text-white shadow-lg scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Lock size={18} />
                Encode
              </button>
              <button
                onClick={() => setOperation('decode')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  operation === 'decode'
                    ? 'bg-indigo-600 text-white shadow-lg scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Unlock size={18} />
                Decode
              </button>
            </div>
          </div>

          {/* Text Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Enter your message to ${operation}...`}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 resize-none"
            />
          </div>

          {/* Shift Value Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Shift Value (1-25)
            </label>
            <input
              type="number"
              min="1"
              max="25"
              value={shiftValue}
              onChange={(e) => setShiftValue(parseInt(e.target.value) || 1)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
            />
            <p className="text-xs text-gray-500 mt-1">
              Higher values create more complex codes
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleCipher}
              className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              {operation === 'encode' ? 'Encode Message' : 'Decode Message'}
            </button>
            <button
              onClick={clearAll}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all duration-200 flex items-center gap-2"
            >
              <RotateCcw size={18} />
              Clear
            </button>
          </div>
        </div>

        {/* Result Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            Result
          </h2>

          {result ? (
            <div className="space-y-4">
              {/* Operation Info */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">Operation:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    result.operation === 'encode' 
                      ? 'bg-indigo-100 text-indigo-700' 
                      : 'bg-green-100 text-green-700'
                  }`}>
                    {result.operation === 'encode' ? 'Encoded' : 'Decoded'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">Shift Value:</span>
                  <span className="text-sm font-mono bg-gray-200 px-2 py-1 rounded">
                    {result.shift}
                  </span>
                </div>
              </div>

              {/* Result Text */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {result.operation === 'encode' ? 'Encoded Message' : 'Decoded Message'}
                </label>
                <div className="relative">
                  <textarea
                    value={result.text}
                    readOnly
                    rows={4}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg font-mono text-sm resize-none"
                  />
                  <button
                    onClick={copyToClipboard}
                    className="absolute top-3 right-3 p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all duration-200"
                    title="Copy to clipboard"
                  >
                    {copied ? (
                      <CheckCircle size={18} className="text-green-600" />
                    ) : (
                      <Copy size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Copy Status */}
              {copied && (
                <div className="text-green-600 text-sm flex items-center gap-2">
                  <CheckCircle size={16} />
                  Copied to clipboard!
                </div>
              )}

              {/* Character Analysis */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-800 mb-2">Analysis</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-blue-600">Total Characters:</span>
                    <span className="ml-2 font-mono">{result.text.length}</span>
                  </div>
                  <div>
                    <span className="text-blue-600">Letters Only:</span>
                    <span className="ml-2 font-mono">
                      {result.text.replace(/[^a-zA-Z]/g, '').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Lock size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg">Your encoded/decoded message will appear here</p>
              <p className="text-sm">Enter a message and click the button to get started</p>
            </div>
          )}
        </div>
      </div>

      {/* How It Works Section */}
      <div className="mt-12 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-8">
        <h3 className="text-2xl font-semibold text-gray-800 mb-4">How the Caesar Cipher Works</h3>
        <div className="grid md:grid-cols-2 gap-6 text-gray-700">
          <div>
            <h4 className="font-semibold text-indigo-600 mb-2">Encoding</h4>
            <p className="text-sm leading-relaxed">
              Each letter in your message is shifted forward in the alphabet by the shift value. 
              For example, with a shift of 3: A becomes D, B becomes E, and so on. 
              When we reach Z, it wraps around to A.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-purple-600 mb-2">Decoding</h4>
            <p className="text-sm leading-relaxed">
              To decode, we shift letters backward by the same amount. 
              Non-letter characters (spaces, punctuation) remain unchanged. 
              The cipher preserves the case of letters (uppercase/lowercase).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecretCodeGenerator;