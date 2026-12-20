Pod::Spec.new do |s|
  s.name           = 'LamplightVoice'
  s.version        = '1.0.0'
  s.summary        = 'Lamplight narrator voices, made on the device'
  s.description    = 'Runs the Kokoro-82M voice model with CoreML so narration never leaves the iPad.'
  s.author         = 'Jesse Treas'
  s.homepage       = 'https://github.com/jessetreas/lamplight-learning'
  s.license        = { :type => 'Apache-2.0' }
  s.platforms      = { :ios => '18.0' }
  s.source         = { :git => '' }
  s.static_framework = true
  s.swift_version  = '5.9'
  s.dependency 'ExpoModulesCore'
  s.frameworks     = 'CoreML', 'NaturalLanguage', 'AVFoundation'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES', 'SWIFT_COMPILATION_MODE' => 'wholemodule' }
  s.source_files   = '**/*.swift'
end
