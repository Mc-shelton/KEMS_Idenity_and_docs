# Identity Service
Users
- [properties] Name, email, phone, password, agent_ref_id, thumbnail, campaign_id, status
- [enums] status
Roles
- [properties] role, type, acls_id
- [enums] type
Acls
- [properties] can_read, can_approve, can_edit_profile, can_delete, can_edit_settings, weight
Sessions
- [properties] session_id, owner_id alive
- [enums] alive
Verification
- [properties] kind, code
- [enum] kind


# Onboarding/Profiles Service
Campaings
- [properties] owner_id, name, unit_map
KYC
- [properties] owner_id, storage_ref_id
Subscriptions
- [properties] campaign_id, tier_id, date
tier
- [properties] name, type, perks_json, price, frequency, promoted
- [enums] type

# Notifications
notifications
- [properties] title, content, summery, type, status, date_time, reciever_id, actor_id
- [enums] type, status
broadcasts
- [properties] campaign_id, title, type, summery, content, stage, audience_description, file_id, schedule, date
- [enums] type, stage
saved_audience
- [properties] name, campaign_id, type, contact_json
- [enums] type

# Bridge Service
Credentials
- [properties] service, campaign_id, credentials_code, credentials_json, status
- [enums] status

# Voter Service
electral_units
- [properties] name, unit, code, parent_id, geo-boundaries-json
- [enums] unit
unit_maps
- [properties] name, unit_id, code, parent_id, geo-boundaries
voter_units
- [properties] name, unit_id, score, gender, age, occupation, meta_data, geo-boundaries
34As
inventory
forms
incidences
Agents
- [properties] campaign_id, unit_id, level_id, 
agent_units
- [properties] agent_id, unit_id, campaign_id, level_id
AgentLevels
- [propertiies] level, 



# Storage Services
[Documents, Images, Videos, Audios, Others]
- [properties] name, extension, storage_ref_id, source, link
- [enums] source

# Inteligence Service
Chats
- [properties] title, owner_id
History
- [properties] chat_id, type, prompt, response, previous_id, chat_id
- [enums] type
signals
- [properties] campaign_id, signal, unit_id
NewsMedia
- [properties] source, score, date,title, summery, content, comments_JSON, media_id, key_word, link
- [enums] source
AnalyserActions
- [properties] job_id, unit_id, action, impact

# Wallet Service
Transactions
Wallet



