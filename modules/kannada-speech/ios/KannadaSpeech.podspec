Pod::Spec.new do |spec|
  spec.name = 'KannadaSpeech'
  spec.version = '1.0.0'
  spec.summary = 'Offline Kannada reply recognition for Kannada Daily'
  spec.homepage = 'https://github.com/AI4Bharat/IndicConformerASR'
  spec.license = { :type => 'MIT' }
  spec.author = 'Kannada Daily'
  spec.platform = :ios, '16.4'
  spec.swift_version = '5.9'
  spec.source = { :git => '' }
  spec.static_framework = true
  spec.source_files = '*.swift'
  spec.resource_bundles = { 'KannadaSpeechModels' => ['Resources/*'] }
  spec.dependency 'ExpoModulesCore'
  spec.dependency 'onnxruntime-objc', '1.24.3'
  spec.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
